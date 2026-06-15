from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.sql import func
from database import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, index=True)
    contact_method = Column(String) # "Email" or "Phone"
    contact_info = Column(String) # The actual email address or phone number
    prescription_file_url = Column(String, nullable=True)
    store_location = Column(String, default="Online") # Store that placed order
    customer_address = Column(String, default="Unknown") # Delivery address
    
    # Prescription Details (The actual eye power)
    right_eye_sph = Column(Float) # Spherical power Right Eye
    right_eye_cyl = Column(Float) # Cylindrical power Right Eye
    left_eye_sph = Column(Float)  # Spherical power Left Eye
    left_eye_cyl = Column(Float)  # Cylindrical power Left Eye
    
    # Lens & Frame Details
    lens_type = Column(String) # e.g., 'Single Vision', 'Progressive'
    lens_index = Column(Float) # e.g., 1.5, 1.67
    coating = Column(String)   # e.g., 'Anti-Reflective'
    frame_model = Column(String)
    
    # Status and SLA Tracking
    current_stage = Column(String, default="Placed") 
    delay_reason = Column(String, nullable=True) # To log reason for delay
    sla_days = Column(Integer) 
    original_sla_days = Column(Integer)
    is_breached = Column(Boolean, default=False)
    actual_delivery_date = Column(DateTime(timezone=True), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    stage_updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class LensInventory(Base):
    __tablename__ = "lens_inventory"

    id = Column(Integer, primary_key=True, index=True)
    
    # Inventory needs to track specific powers
    sph_power = Column(Float)
    cyl_power = Column(Float)
    
    lens_type = Column(String)
    lens_index = Column(Float)
    coating = Column(String)
    in_stock = Column(Boolean, default=True)
    quantity = Column(Integer, default=10)
