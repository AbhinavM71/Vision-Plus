# AI Prediction Module: How It Works

## 1. What the AI Predicts
The AI model in VisionPlus predicts the **Expected Remaining Hours** to successfully deliver an eyewear order. 

Because eyewear fulfillment is complex and failure-prone (e.g., lenses getting scratched in QC, coatings failing), standard SLA countdowns are often inaccurate. The AI looks at the *history* of the order to mathematically deduce how long it will take to recover from the current state and successfully reach the customer.

## 2. How the AI is Trained
The model is a **Random Forest Regressor** trained on a simulated dataset of 10,000 historical optical lab orders (generated via `train_model.py`). 

It learns from the following features:
- `lens_type` (Single Vision, Progressive, etc.)
- `is_in_stock` (Whether the lens was held in inventory)
- `lifecycle_sequence` (The exact path the order has taken so far, e.g., `placed -> QC -> failed -> reorder -> manufacturing`)
- `qc_fail_reason` (The specific defect that caused a delay, e.g., "Scratched Lens" takes longer to fix than "Frame Alignment")

By analyzing these features, the Random Forest learns the complex, non-linear relationships between specific defects, the sequence of failures, and the total time it takes to finally deliver the product.

## 3. How the Prediction is Used (The Breach Engine)
The prediction is dynamically utilized on the frontend Dashboard to prevent SLA breaches.

1. **Continuous Calculation:** Every time an order updates, the backend calculates:
   `Total Expected Time = Elapsed Time (So far) + AI Predicted Remaining Time`
2. **Breach Evaluation:** It compares this `Total Expected Time` against the `Promised SLA`.
3. **Alerting:** If `Total Expected Time > Promised SLA`, the system triggers an immediate alert.
4. **Action:** The dashboard flags the order with a red `True` badge, and the backend fires off an emergency **Email** to the operations team to prioritize the delayed order.

This turns a reactive system (noticing an order is late *after* the deadline passes) into a proactive system (noticing an order *will* be late days in advance).
