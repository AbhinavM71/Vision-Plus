import random
from sqlalchemy.orm import Session
from database import engine, SessionLocal
import models

# Ensure tables are created
models.Base.metadata.create_all(bind=engine)

def seed_inventory(db: Session):
    # Common prescriptions that are likely to be kept in-house
    common_sph = [0.0, -0.5, -1.0, -1.5, -2.0, -2.5, +1.0, +1.5, +2.0]
    common_cyl = [0.0, -0.25, -0.50, -0.75]
    
    inventory_items = []
    
    # We stock standard single vision lenses with standard index in-house
    for sph in common_sph:
        for cyl in common_cyl:
            item = models.LensInventory(
                sph_power=sph,
                cyl_power=cyl,
                lens_type="Single Vision",
                lens_index=1.5,
                coating="Anti-Reflective",
                in_stock=True
            )
            inventory_items.append(item)
            
    db.add_all(inventory_items)
    db.commit()
    print(f"Seeded {len(inventory_items)} in-house inventory records.")

if __name__ == "__main__":
    db = SessionLocal()
    
    print("Generating mock inventory data...")
    seed_inventory(db)
        
    db.close()
