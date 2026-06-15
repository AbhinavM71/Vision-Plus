import pandas as pd
import numpy as np
import random
import pickle
import os
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error

CSV_FILE = "historical_orders.csv"

if os.path.exists(CSV_FILE):
    print(f"Loading data from existing {CSV_FILE}...")
    df = pd.read_csv(CSV_FILE)
else:
    print("Generating 10,000 realistic rows for optical lab manufacturing...")

    data = []
    lens_types = ["Single Vision", "Bifocal", "Progressive"]
    order_id_counter = 1

    for _ in range(2000): # Generate ~10,000 rows across 2000 orders
        lens_type = random.choice(lens_types)
        is_in_stock = random.choice([True, False])
        mfg_time = 48.0 # Hardcoded manufacturing time
        
        order_rows = []
        
        def simulate_lifecycle():
            # Build the sequence list recursively to find total time
            seq_list = []
            
            def process_placed(current_seq, is_stock, total_hours, current_reason):
                current_seq += " -> placed" if current_seq else "placed"
                time_placed = 0.0 # Status takes 0 time
                total_hours += time_placed
                seq_list.append((current_seq, total_hours, current_reason))
                
                if is_stock:
                    return process_qc(current_seq, is_stock, total_hours, current_reason)
                else:
                    return process_mfg(current_seq, is_stock, total_hours, current_reason)
                    
            def process_mfg(current_seq, is_stock, total_hours, current_reason):
                current_seq += " -> manufacturing"
                if current_reason == "Coating Defect":
                    time_mfg = 12.0
                elif current_reason == "Frame Alignment Issue":
                    time_mfg = 2.0
                else:
                    time_mfg = 48.0 # Full remake
                total_hours += time_mfg
                seq_list.append((current_seq, total_hours, current_reason))
                return process_qc(current_seq, is_stock, total_hours, current_reason)
                
            def process_qc(current_seq, is_stock, total_hours, current_reason):
                current_seq += " -> QC"
                time_qc = 4.0 # Hardcoded QC time
                total_hours += time_qc
                seq_list.append((current_seq, total_hours, current_reason))
                
                if random.random() < 0.15: # 15% fail rate
                    current_reason = random.choice(["Scratched Lens", "Coating Defect", "Power Mismatch", "Frame Alignment Issue"])
                    current_seq += " -> failed"
                    seq_list.append((current_seq, total_hours, current_reason))
                    
                    current_seq += " -> reorder"
                    seq_list.append((current_seq, total_hours, current_reason))
                    
                    # Loop back to placed! Keep the original stock status.
                    return process_placed(current_seq, is_stock, total_hours, current_reason)
                else:
                    return process_delivery(current_seq, total_hours, current_reason)
                    
            def process_delivery(current_seq, total_hours, current_reason):
                current_seq += " -> delivery"
                time_delivery = 24.0 # Hardcoded delivery time
                total_hours += time_delivery
                seq_list.append((current_seq, total_hours, current_reason))
                
                current_seq += " -> delivered"
                seq_list.append((current_seq, total_hours, current_reason)) # Terminal status takes 0 time
                return seq_list, current_seq, total_hours
                
            return process_placed("", is_in_stock, 0, "")
            
        seq_tuples, final_lifecycle, total_actual_hours = simulate_lifecycle()
        
        expected_delivery_hours = (4 if is_in_stock else mfg_time + 4) + 24
        
        for (current_seq, total_hours_so_far, reason) in seq_tuples:
            noise = random.uniform(-0.5, 0.5)
            # Exact remaining time prediction
            prep = max(0, total_actual_hours - total_hours_so_far + noise)
                
            data.append({
                "order_id": order_id_counter,
                "lens_type": lens_type,
                "lifecycle_sequence": current_seq,
                "qc_fail_reason": reason,
                "final_full_lifecycle": final_lifecycle,
                "is_in_stock": is_in_stock,
                "expected_delivery_hours": expected_delivery_hours,
                "total_actual_hours": total_actual_hours,
                "expected_remaining_hours": 0 if "delivered" in current_seq else prep
            })
            
        order_id_counter += 1

    df = pd.DataFrame(data)
    print(f"Saving generated data to {CSV_FILE}...")
    df.to_csv(CSV_FILE, index=False)

# Dummy encode categorical variables
df_for_training = df.drop(columns=["order_id"])
df_encoded = pd.get_dummies(df_for_training, columns=["lens_type", "lifecycle_sequence", "qc_fail_reason"], drop_first=False)

X = df_encoded.drop(["expected_remaining_hours", "total_actual_hours", "final_full_lifecycle"], axis=1)
y = df_encoded[["expected_remaining_hours", "total_actual_hours"]]

print("Splitting into Train, Validation, and Test sets...")
# 70% Train, 15% Validation, 15% Test
X_temp, X_test, y_temp, y_test = train_test_split(X, y, test_size=0.15, random_state=42)
X_train, X_val, y_train, y_val = train_test_split(X_temp, y_temp, test_size=0.1765, random_state=42) # 0.1765 of 0.85 is ~0.15

print("Training Multi-Output Random Forest Regressor on Train set...")
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

print("Validating model...")
y_val_pred = model.predict(X_val)
val_r2 = r2_score(y_val, y_val_pred)
print(f"Validation R^2 Score (Confidence): {val_r2:.4f}")

print("Testing model...")
y_test_pred = model.predict(X_test)
test_r2 = r2_score(y_test, y_test_pred)
print(f"Test R^2 Score (Confidence): {test_r2:.4f}")

print("Saving model, schema, and confidence metrics...")
model_data = {
    'model': model,
    'columns': list(X.columns),
    'confidence': test_r2
}

with open("tat_model.pkl", "wb") as f:
    pickle.dump(model_data, f)

print(f"Model successfully saved to tat_model.pkl with {test_r2*100:.1f}% accuracy.")
