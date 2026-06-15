from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# 1. Base schema for common attributes
class OrderBase(BaseModel):
    customer_name: str
    contact_method: str
    contact_info: str
    store_location: str
    customer_address: str
    prescription_file_url: Optional[str] = None
    
    # Prescription
    right_eye_sph: float
    right_eye_cyl: float
    left_eye_sph: float
    left_eye_cyl: float
    
    # Lens details
    lens_type: str
    lens_index: float
    coating: str
    frame_model: str
    sla_days: int

# 2. Schema for creating a new order (inherits everything from OrderBase)
class OrderCreate(OrderBase):
    pass

# 3. Schema for returning an order to the user (adds ID and system fields)
class OrderResponse(OrderBase):
    id: int
    current_stage: str = "Placed"
    delay_reason: Optional[str] = None
    original_sla_days: int
    is_breached: bool
    actual_delivery_date: Optional[datetime] = None
    created_at: datetime
    stage_updated_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# 4. Schema for updating an order's status
class OrderStatusUpdate(BaseModel):
    new_stage: str
    delay_reason: Optional[str] = None
    delay_reason: Optional[str] = None

# 5. Schema for checking Inventory
class InventoryCheck(BaseModel):
    sph_power: float
    cyl_power: float
    lens_type: str
    lens_index: float
    coating: str

# 6. Schema for TAT Prediction (Module 3)
class PredictionRequest(BaseModel):
    order_id: int = 0
    lens_type: str
    current_stage: str
    is_in_stock: bool
    sla_days: int
    store_location: str
    delay_reason: Optional[str] = None
    customer_address: str
