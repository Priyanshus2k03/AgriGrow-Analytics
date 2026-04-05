# 🌾 AgriGrow Analytics — Advanced Agricultural Intelligence Platform

**AgriGrow** is a state-of-the-art, production-ready agricultural decision support system designed to empower farmers, agronomists, and agricultural enterprises. 

By leveraging a robust microservices architecture that combines high-performance machine learning with real-time generative AI, AgriGrow provides precise, data-driven insights tailored to localized environmental, soil, and vegetation datasets.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/release/python-3100/)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-00a67d?logo=fastapi)](https://fastapi.tiangolo.com/)

---

## ✨ Enterprise Features & Core Microservices

AgriGrow connects a dynamic, responsive Next.js frontend with a deeply integrated FastAPI back-end serving real-time predictions. The entire user interface features a premium dark glassmorphism aesthetic with tailored green-black gradients for maximum clarity and visual appeal.

### 1. 🌿 Crop Health Predictor 
- **Underlying Technology**: Random Forest Classifier
- **Capabilities**: Analyzes 23 disparate farm parameters (including NDVI, SAVI, Chlorophyll Content, Soil Moisture, and Weather Variables) via interactive range sliders to instantly diagnose the physiological health of the crop as *Healthy* or *Stressed*, enabling preemptive action.

### 2. 🌱 Smart Crop Recommender 
- **Underlying Technology**: Gradient Boosting / Custom Ensembles
- **Capabilities**: Evaluates precise soil N-P-K ratios, temperature, humidity, and rainfall to recommend the top three most viable crop types with quantified probability confidence scores.

### 3. 🚜 Yield Forecaster Analytics 
- **Underlying Technology**: XGBoost Regressor
- **Capabilities**: Estimates total seasonal agricultural production (in metric tons) using historical state data, acreage, rainfall patterns, fertilizer, and pesticide application volumes. Computations are dynamically fetched from the model's categorical structure.

### 4. 🦠 Disease Vision AI 
- **Underlying Technology**: Convolutional Neural Networks (CNNs) using TensorFlow/Keras
- **Capabilities**: Directly processes high-resolution leaf imagery uploads to classify, diagnose, and prescribe treatments for a diverse taxonomy of crop diseases with >95% lab-verified precision.

### 5. 🤖 AgriGrow GenAI Agronomist 
- **Underlying Technology**: Google Gemini 2.0 / NLP keyword-matching
- **Capabilities**: A highly conversational, specialized agricultural assistant. Features a seamless, dual-mode fallback architecture: if the primary API is offline or rate-limited, the system seamlessly transitions to a natural-language rule-based engine.

---

## 🛠️ Technology Stack Architecture

### Backend Engine
- **Framework**: Python, FastAPI, Uvicorn
- **Machine Learning**: Scikit-Learn, XGBoost, Pandas, Numpy, Joblib
- **Deep Learning**: TensorFlow / Keras
- **Generative AI**: `google-generativeai` SDK

### Frontend Dashboard
- **Framework**: React 19, Next.js (App Router), TypeScript
- **Styling**: Tailwind CSS v4 tightly integrated with a custom Premium Dark Glassmorphism Agriculture aesthetic.
- **Icons**: Lucide-React
- **State Management**: React Hooks (useState, useRef)

---

## 📂 Repository Structure

```text
AgriGrow/
├── AgriGrow_ML_Backend/
│   ├── main.py                   # Central FastAPI application server & GenAI router
│   ├── requirements.txt          # Python deployment dependencies
│   ├── extract_classes.py        # Utility script to align frontend categories dynamically
│   ├── .env                      # API keys (GEMINI_API_KEY)
│   ├── crop_health/              # Compiled RF Models and Preprocessors
│   ├── crop_recommendation/      # Encoders and Scalers
│   ├── disease_detection/        # Deep Learning CNN artifact (.h5) & taxonomy arrays 
│   └── yield_prediction/         # Pre-trained XGBoost model 
├── agrigrow-dashboard/
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app/                  # Next.js App Router Pages
│       │   ├── globals.css       # Complete UI design system & dynamic variables
│       │   ├── page.tsx          # Global Dashboard Root
│       │   ├── crop-health/      # Predictive form component UI
│       │   ├── crop-recommend/   # Predictive form component UI
│       │   ├── yield-forecast/   # Predictive form component UI
│       │   ├── disease-detect/   # Upload vision UI interface
│       │   └── chatbot/          # Chat interface with real-time markdown parsing
│       ├── components/           # Reusable form controls and navigation
│       └── lib/                  
│           └── api.ts            # Type-safe native Fetch APIs mapped to Pydantic models
└── README.md
```

---

## 🚀 Quick Start & Deployment Guide

### 1. Backend Server Initialization

```bash
cd AgriGrow_ML_Backend

# Install standard dependencies
pip install -r requirements.txt

# Create your .env file in this directory with your actual Gemini Key:
# GEMINI_API_KEY=your_key_here

# Launch the Uvicorn server (Default port: 8000)
python main.py
```
> **Note**: The backend will initialize and load all `.pkl` and `.h5` model artifacts into memory sequentially. Swagger UI openAPI documentation is instantly available at `http://localhost:8000/docs`.

### 2. Frontend Application Initialization

```bash
cd agrigrow-dashboard

# Install precise node modules
npm install

# Build and start the development server
npm run dev
```
> **Note**: The dashboard is dynamically served at `http://localhost:3000`.

---

## 📡 API Endpoint Reference Mapping

| HTTP Verb | Route | Internal Execution Architecture |
|-----------|-------|-------------------------------|
| `POST` | `/api/predict-health` | Pydantic validation → `preprocessor.transform()` → `rf_model.predict()` |
| `POST` | `/api/recommend-crop` | Data normalization → `rec_scaler.transform()` → `rec_model.predict_proba()` (Top 3 indices sorted) |
| `POST` | `/api/predict-yield`  | Text stripping → `yield_preprocessor.transform()` → `xgboost_model.predict()` |
| `POST` | `/api/detect-disease` | BytesIO → `tf.image.resize()` → `cnn_model.predict()` → np.argmax validation |
| `POST` | `/api/chat`           | `genai.generate_content()` → Fallback error catching → `get_fallback_response()` |

---

## 🏆 System Design Philosophy
Built with extreme precision regarding User Experience (UX), AgriGrow entirely eliminates the need for manual numeric form-typing by using bound, dynamically validated interactive range sliders for metrics ranging from Nitrogen content to Wind Speed. 

Additionally, categorical inputs are completely data-driven, drawn exclusively from underlying ML pipeline categorical transformations, avoiding schema validation mismatches entirely.

*Designed for the Modern Agricultural Engineer.*
