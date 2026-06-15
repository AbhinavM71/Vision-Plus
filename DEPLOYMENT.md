# Deployment & Execution Guide

This guide explains how to run the VisionPlus AI Order Management System locally on your machine, as well as how to deploy it to the cloud for your final submission.

---

## 💻 1. How to Run Locally

### Step 1: Start the Backend (FastAPI & AI)
The backend powers the database and the Machine Learning prediction engine.

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # On Windows:
   python -m venv venv
   venv\Scripts\activate
   
   # On Mac/Linux:
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install the dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Train the AI model (this generates the `tat_model.pkl` file):
   ```bash
   python train_model.py
   ```
5. Start the backend server:
   ```bash
   uvicorn main:app --reload
   ```
   *The backend is now running at `http://127.0.0.1:8000`*

### Step 2: Start the Frontend (Next.js)
The frontend powers the Customer Portal and the Team Dashboard.

1. Open a **new** terminal (keep the backend running) and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the Node packages:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend is now running at `http://localhost:3000`*

---

## 🚀 2. How to Deploy to the Cloud

Because this project uses a backend with a persistent database (`orders.db`) and a heavy machine learning model, you must deploy the Frontend and Backend separately. 

### Deploying the Frontend (Vercel)
Vercel is the creator of Next.js and is the absolute best place to host your frontend.

1. Push your code to GitHub (if you haven't already).
2. Go to **[vercel.com](https://vercel.com/)** and sign in with your GitHub account.
3. Click **Add New -> Project**.
4. Import your `visionplus-ai` repository from GitHub.
5. **CRITICAL STEP:** Before clicking Deploy, you must configure the "Root Directory":
   - Find the **Root Directory** setting.
   - Click Edit, and select the `frontend` folder (because the Next.js app isn't in the root of the repo).
6. Click **Deploy**. Vercel will automatically build and host your frontend!

### Deploying the Backend (Render or Railway)
> [!WARNING]  
> **Do not deploy the backend to Vercel.** Vercel uses "Serverless Functions" which are read-only. This means your SQLite database (`orders.db`) would be wiped clean every few minutes! 

To host the backend properly so your database saves permanently:
1. Go to **[render.com](https://render.com/)** or **[railway.app](https://railway.app/)** and sign in with GitHub.
2. Create a new **Web Service**.
3. Connect your `visionplus-ai` GitHub repository.
4. Set the **Root Directory** to `backend`.
5. Set the **Build Command** to:
   ```bash
   pip install -r requirements.txt && python train_model.py
   ```
6. Set the **Start Command** to:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```
7. Click Deploy! 

### Final Integration Step
Once your backend is live on Render/Railway, it will give you a public URL (e.g., `https://visionplus-backend.onrender.com`). 

You must go into your frontend code (specifically `frontend/src/app/page.tsx` and `frontend/src/app/customer/page.tsx`) and change all the `http://127.0.0.1:8000` links to your new live backend URL! Then commit and push to GitHub, and Vercel will automatically update your frontend.
