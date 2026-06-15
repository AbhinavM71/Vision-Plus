# VisionPlus: AI-Powered Order Management System

## Overview
VisionPlus is a full-stack, AI-driven order management system built for eyewear brands. Handling eyewear fulfillment is complex because each order carries a unique prescription, lens type, index, coating, and frame. This system actively tracks the lifecycle of every order from placement to delivery, while utilizing Machine Learning to predict SLA breaches before they happen.

## Core Modules (As Per Assignment Requirements)

### 1. Lens Inventory Management
- **How it works:** When a customer places an order via the Customer Portal, the backend instantly checks the `sla_days` required based on current inventory logic.
- **Stock Logic:** Standard configurations (e.g., Single Vision) are considered "in-house" and are routed directly to Quality Control with a short SLA (2 days). Complex configurations (e.g., Progressive or Bifocal lenses) are routed to Manufacturing with a longer SLA (4-6 days).

### 2. Status Change & Dashboard
- **How it works:** The central command dashboard provides a real-time view of all active and completed orders. 
- **Features:** 
  - Teams can filter orders by Status, Lens Type, and Store Location.
  - Active and Completed orders are automatically separated into clean tabs.
  - The team can manually update the status of any active order and log specific failure reasons (e.g., "Scratched Lens", "Coating Defect").

### 3. TAT Prediction & Breach Alerts (AI Module)
- **How it works:** Every time an order status updates, the system feeds the order's entire lifecycle sequence, current stage, and failure reason into a trained Random Forest Regressor model.
- **Breach Alerts:** The AI predicts the *exact* number of hours remaining to deliver the product. If the (Elapsed Time + Predicted Remaining Time) exceeds the original Promised SLA, the system automatically flags a **TRUE (BREACH)** risk.
- **Notifications:** Upon detecting a breach risk, the system automatically dispatches an emergency email alert to the internal team detailing the order ID, failure reason, and predicted delay.

## Tech Stack
- **Frontend:** Next.js (React), TypeScript, CSS Modules
- **Backend:** FastAPI, Python, SQLite (SQLAlchemy)
- **AI/ML:** Scikit-Learn (Random Forest), Pandas
- **Notifications:** smtplib (Gmail Integration)

## Getting Started

### 1. Backend Setup
```bash
cd backend
python -m venv venv
# Activate the virtual environment:
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

pip install -r requirements.txt
python train_model.py     # Train the AI model
uvicorn main:app --reload # Start the server
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
