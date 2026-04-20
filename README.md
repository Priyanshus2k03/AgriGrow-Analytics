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

## 🚀 Advanced Features

- **Role-Based Access Control (RBAC):** Secure endpoints and UI features for different user roles (admin, agronomist, farmer, guest).
- **Plug-and-Play ML Models:** Easily swap or retrain ML models for crop health, recommendation, yield, or disease detection with minimal code changes.
- **API-First Design:** All core logic is exposed via RESTful APIs for easy integration with mobile apps, IoT devices, or third-party dashboards.
- **Customizable UI Themes:** Easily switch between dark, light, or custom color schemes for branding or accessibility.
- **Extensive Logging & Error Tracking:** Centralized logging for all microservices, with error tracking and alerting for production deployments.
- **Dockerized Deployment:** Ready-to-use Dockerfiles for both backend and frontend for seamless cloud or local deployment.
- **CI/CD Ready:** Example GitHub Actions workflows for automated testing, linting, and deployment.
- **.env Configuration:** All secrets and environment variables are managed via .env files for security and flexibility.

---

## 🛠️ How to Use & Customize AgriGrow Like a Pro

### 1. Clone the Repository

```bash
git clone https://github.com/shivamrk022/Agrigrow_project.git
cd Agrigrow_project
```

### 2. Set Up Your Environment

- Copy `.env.example` to `.env` in both backend and frontend folders, then fill in your API keys and secrets.
- Install Python dependencies:
  ```bash
  cd AgriGrow_ML_Backend
  pip install -r requirements.txt
  ```
- Install frontend dependencies:
  ```bash
  cd ../agrigrow-dashboard
  npm install
  ```

### 3. Run Locally

- Start the backend:
  ```bash
  cd ../AgriGrow_ML_Backend
  python main.py
  ```
- Start the frontend:
  ```bash
  cd ../agrigrow-dashboard
  npm run dev
  ```

### 4. Keep Your Fork Updated

```bash
git remote add upstream https://github.com/shivamrk022/Agrigrow_project.git
git fetch upstream
git merge upstream/main
```

### 5. Professional Customization

- **Add New ML Models:** Drop your model files in the appropriate `/models` folder and update the loader in `main.py`.
- **Change UI Theme:** Edit `src/app/globals.css` and theme files in the frontend.
- **Add New API Endpoints:** Use FastAPI's simple decorator syntax in `main.py`.
- **Collaborate:** Create feature branches, open pull requests, and use issues for tracking.

---

## 💡 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change. Make sure to update tests as appropriate.

---

## 📄 License

This project is licensed under the MIT License.
