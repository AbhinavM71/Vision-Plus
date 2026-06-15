import pickle
import pandas as pd

with open('tat_model.pkl', 'rb') as f:
    ml_data = pickle.load(f)
    model = ml_data['model']
    cols = ml_data['columns']

def p(stock, reason, seq):
    d = {c: 0 for c in cols}
    d['is_in_stock'] = stock
    d['lens_type_Single Vision'] = 1
    if seq in d:
        d[seq] = 1
    
    reason_key = f'qc_fail_reason_{reason}'
    if reason_key in d:
        d[reason_key] = 1
        
    df = pd.DataFrame([d])[cols]
    res = model.predict(df)[0]
    print(f"Stock={stock}, Reason='{reason}', Seq='{seq}' -> Remaining: {res[0]:.1f}, Total: {res[1]:.1f}")

seq1 = "lifecycle_sequence_placed -> manufacturing -> QC -> failed -> reorder -> placed"
seq2 = "lifecycle_sequence_placed -> QC -> failed -> reorder -> placed"

reasons = ["Scratched Lens", "Coating Defect", "Power Mismatch", "Frame Alignment Issue", ""]

for r in reasons:
    p(False, r, seq1)

for r in reasons:
    p(True, r, seq2)

# Also test if sequence fallback was "placed"
for r in reasons:
    p(False, r, "lifecycle_sequence_placed")
