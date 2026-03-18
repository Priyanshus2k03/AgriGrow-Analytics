# 🌾 AgriGrow — AI-Powered Smart Agriculture Intelligence

An AI-driven agricultural decision support system that monitors crop health using machine learning and provides instant diagnoses based on environmental, soil, and vegetation data.

## ✨ Features

| Module | Status | Description |
|--------|--------|-------------|
| **Crop Health Prediction** | ✅ Live | Input 23 farm parameters → instant Healthy/Stressed diagnosis via Random Forest |
| **Leaf Disease Detection** | 🔜 Phase 2 | Upload a leaf photo → CNN-powered disease identification + treatment recommendations |

## 🛠️ Tech Stack

- **Backend**: Python · FastAPI · scikit-learn · joblib · pandas
- **Frontend**: React 18 · Vite 5 · Vanilla CSS (dark agriculture theme)
- **ML Model**: Random Forest Classifier (trained on 75 MB agriculture dataset)

## 📂 Project Structure

```
AgriGrow/
├── AgriGrow_ML_Backend/
│   ├── main.py                   # FastAPI server with prediction endpoints
│   ├── requirements.txt          # Python dependencies
│   ├── artifacts/
│   │   └── preprocessor.pkl      # Saved StandardScaler & OneHotEncoder
│   ├── models/final/
│   │   └── crop_health_rf_model.pkl  # Trained Random Forest model
│   └── data/raw/
│       └── agriculture_dataset.csv   # Training dataset
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # App shell + sidebar navigation
│       ├── index.css             # Full design system
│       └── pages/
│           ├── DashboardPage.jsx # Overview + stats + CTA
│           └── PredictPage.jsx   # 23-parameter form + prediction result
└── README.md
```

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd AgriGrow_ML_Backend
pip install -r requirements.txt
python main.py
```

The FastAPI server starts at **http://localhost:8000**. Verify at http://localhost:8000/docs.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The React app opens at **http://localhost:5173**.

### 3. Use the App

1. Open http://localhost:5173
2. Browse the **Dashboard** for an overview
3. Navigate to **Crop Health** → adjust the 23 sliders → click **Analyse Crop Health**
4. View the AI prediction result (Healthy ✅ or Stressed 🚨)

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Health check |
| `POST` | `/api/predict-health` | Crop health prediction (23 JSON fields) |
| `POST` | `/api/detect-disease` | Leaf disease detection — Phase 2 stub |

## 👥 Authors

Final Year Project · 2026
