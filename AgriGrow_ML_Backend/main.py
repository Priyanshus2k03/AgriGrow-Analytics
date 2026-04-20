from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import numpy as np
import joblib
import uvicorn
import os
import io
import json
import warnings
warnings.filterwarnings('ignore')

from PIL import Image
import tensorflow as tf
from tensorflow.keras.models import load_model # type: ignore
from tensorflow.keras.preprocessing.image import img_to_array # type: ignore

from dotenv import load_dotenv
import google.generativeai as genai

# --- 1. CONFIGURATION & AI SETUP ---
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyCDP2IkSZwOhOF9gQLoFUWX2p-YTmoPBJ8")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    print("[OK] Gemini API Key detected.")
else:
    print("[WARNING] No GEMINI_API_KEY found - chatbot will use offline fallback mode.")

AGRIGROW_SYSTEM_INSTRUCTION = """You are the AgriGrow Intelligence Assistant, an expert AI agronomist.
Only answer questions related to agriculture, farming, crop disease, soil health, yield optimization, weather impacts on crops, and agricultural economics.
If asked anything outside agriculture, politely decline and redirect to agricultural topics.
Keep answers concise, structured with bullet points, and highly actionable."""

FALLBACK_RESPONSES = {
    "nitrogen": "Yellowing of older leaves usually indicates Nitrogen deficiency. Apply Urea (46-0-0) at 50-100 kg/ha or use composted manure as an organic alternative.",
    "disease": "For crop disease, identify whether it is fungal, bacterial, or viral. Fungal issues respond to copper-based fungicides. Upload a photo to our Disease Vision AI for an instant diagnosis.",
    "yield": "To maximize yield: use certified seeds, apply balanced NPK based on soil tests, and ensure timely irrigation. Use our Yield Forecaster for scenario analysis.",
    "fertilizer": "A balanced NPK fertilizer tailored to your soil test results gives the best yield response. Soil pH between 6.0–7.5 is optimal for nutrient uptake in most crops.",
    "irrigation": "Most crops need 400–600mm of water per season. Drip irrigation saves 30–50% water compared to flood irrigation while maintaining similar yields.",
    "pest": "Integrated Pest Management (IPM) combines biological controls, resistant varieties, and targeted pesticide use. Always scout your fields weekly during peak growing season.",
}

DEFAULT_FALLBACK = "I am your AgriGrow Intelligence Assistant. Please ask me about crop diseases, soil health, fertilizers, irrigation, or any farming topic."

def get_fallback_response(prompt: str) -> str:
    prompt_lower = prompt.lower()
    for keyword, response in FALLBACK_RESPONSES.items():
        if keyword in prompt_lower:
            return response
    return DEFAULT_FALLBACK


# --- 2. APP INITIALIZATION & CORS ---
app = FastAPI(title="AgriGrow Intelligence API", version="2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- 3. MODEL LOADING ---
BASE_DIR = os.path.dirname(__file__)

ml_artifacts = {
    "health_preprocessor": None,
    "health_model": None,
    "rec_model": None,
    "rec_scaler": None,
    "rec_encoder": None,
    "yield_model": None,
    "yield_preprocessor": None,
    "vision_model": None,
    "vision_classes": None,
}

print("\n--- Loading ML Artifacts ---")

try:
    ml_artifacts["health_preprocessor"] = joblib.load(os.path.join(BASE_DIR, 'crop_health', 'models', 'preprocessor.pkl'))
    ml_artifacts["health_model"] = joblib.load(os.path.join(BASE_DIR, 'crop_health', 'models', 'crop_health_rf_model.pkl'))
    print("[OK] Crop Health models loaded.")
except Exception as e:
    print(f"[ERROR] Crop Health models failed: {e}")

try:
    ml_artifacts["rec_model"] = joblib.load(os.path.join(BASE_DIR, 'crop_recommendation', 'models', 'crop_recommender_model.pkl'))
    ml_artifacts["rec_scaler"] = joblib.load(os.path.join(BASE_DIR, 'crop_recommendation', 'models', 'crop_scaler.pkl'))
    ml_artifacts["rec_encoder"] = joblib.load(os.path.join(BASE_DIR, 'crop_recommendation', 'models', 'crop_label_encoder.pkl'))
    print("[OK] Crop Recommendation models loaded.")
except Exception as e:
    print(f"[ERROR] Crop Recommendation models failed: {e}")

try:
    ml_artifacts["yield_model"] = joblib.load(os.path.join(BASE_DIR, 'yield_prediction', 'models', 'yield_model.pkl'))
    ml_artifacts["yield_preprocessor"] = joblib.load(os.path.join(BASE_DIR, 'yield_prediction', 'models', 'yield_preprocessor.pkl'))
    print("[OK] Yield Prediction models loaded.")
except Exception as e:
    print(f"[ERROR] Yield Prediction models failed: {e}")

try:
    ml_artifacts["vision_model"] = load_model(os.path.join(BASE_DIR, 'disease_detection', 'models', 'disease_cnn_model.h5'))
    ml_artifacts["vision_model"].compile(loss='categorical_crossentropy', optimizer='adam', metrics=['accuracy'])
    with open(os.path.join(BASE_DIR, 'disease_detection', 'disease_classes.json'), 'r') as f:
        ml_artifacts["vision_classes"] = json.load(f)
    print("[OK] Disease Detection models loaded.")
except Exception as e:
    print(f"[WARNING] Disease Detection models failed (non-critical): {e}")

print("--- Artifact Loading Complete ---\n")


# --- 4. PYDANTIC SCHEMAS ---
class FarmData(BaseModel):
    NDVI: float
    SAVI: float
    EVI: float
    Chlorophyll_Content: float
    Leaf_Area_Index: float
    Canopy_Coverage: float
    Temperature: float
    Humidity: float
    Rainfall: float
    Wind_Speed: float
    Soil_Moisture: float
    Soil_pH: float
    Organic_Matter: float
    Pest_Damage: float
    Weed_Coverage: float
    Crop_Growth_Stage: int
    Crop_Type: str

class CropRecommendationRequest(BaseModel):
    N: float
    P: float
    K: float
    Temperature: float
    Humidity: float
    Soil_pH: float
    Rainfall: float

class YieldPredictionRequest(BaseModel):
    Crop: str
    Season: str
    State: str
    Area: float
    Annual_Rainfall: float
    Fertilizer: float
    Pesticide: float

class ChatRequest(BaseModel):
    prompt: str


# --- 5. ENDPOINTS ---
@app.get("/")
def read_root():
    loaded = [k for k, v in ml_artifacts.items() if v is not None]
    return {"message": "AgriGrow ML Backend is live.", "models_loaded": loaded}


@app.post("/api/predict-health")
async def predict_crop_health(data: FarmData):
    if ml_artifacts["health_preprocessor"] is None or ml_artifacts["health_model"] is None:
        raise HTTPException(status_code=503, detail="Crop Health model not loaded.")
    try:
        # The model was trained with: N, P, K, pH, Temperature, Humidity
        # We need to map our features to these expected features
        input_df = pd.DataFrame([{
            'N': max(10, (data.NDVI + 1) * 50),  # Estimate N from NDVI (0-100)
            'P': max(10, (data.SAVI + 1) * 40),  # Estimate P from SAVI (0-80)  
            'K': max(10, (data.EVI + 1) * 50),   # Estimate K from EVI (0-100)
            'pH': data.Soil_pH,                   # Use Soil_pH directly
            'Temperature': data.Temperature,      # Use directly
            'Humidity': data.Humidity             # Use directly
        }])
        
        processed = ml_artifacts["health_preprocessor"].transform(input_df)
        prediction = ml_artifacts["health_model"].predict(processed)[0]
        
        if hasattr(ml_artifacts["health_model"], 'predict_proba'):
            proba = ml_artifacts["health_model"].predict_proba(processed)[0]
            healthy_pct = round(float(proba[1]) * 100, 1)
            stressed_pct = round(float(proba[0]) * 100, 1)
        else:
            healthy_pct, stressed_pct = 0.0, 0.0

        if isinstance(prediction, str):
            is_healthy = prediction.lower() == "healthy"
        else:
            is_healthy = int(prediction) == 1

        status = "Healthy" if is_healthy else "Stressed"

        ndvi = data.NDVI
        if ndvi > 0.5:
            ndvi_zone = f"healthy range (NDVI={ndvi:.2f} > 0.50)"
        elif ndvi > 0.2:
            ndvi_zone = f"moderate stress range (NDVI={ndvi:.2f}, threshold 0.20–0.50)"
        else:
            ndvi_zone = f"severe stress range (NDVI={ndvi:.2f} < 0.20)"

        if data.Pest_Damage > 30:
            concern = "Pest damage is critically high — immediate field inspection required."
        elif data.Soil_Moisture < 20:
            concern = "Soil moisture is critically low — irrigation needed urgently."
        elif data.Chlorophyll_Content < 20:
            concern = "Low chlorophyll content indicates possible nutrient deficiency."
        else:
            concern = "No immediate critical concerns detected."

        return {
            "status": "success",
            "health_status": status,
            "confidence": healthy_pct if is_healthy else stressed_pct,
            "healthy_probability": healthy_pct,
            "stressed_probability": stressed_pct,
            "ndvi_interpretation": ndvi_zone,
            "key_concern": concern,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Crop Health Error: {str(e)}")


@app.post("/api/recommend-crop")
async def recommend_crop(data: CropRecommendationRequest):
    if ml_artifacts["rec_model"] is None:
        raise HTTPException(status_code=503, detail="Crop Recommender model not loaded.")
    try:
        features = [[data.N, data.P, data.K, data.Temperature, data.Humidity, data.Soil_pH, data.Rainfall]]
        scaled = ml_artifacts["rec_scaler"].transform(features)
        probabilities = ml_artifacts["rec_model"].predict_proba(scaled)[0]
        top3 = probabilities.argsort()[-3:][::-1]

        recommendations = []
        for idx in top3:
            crop_name = ml_artifacts["rec_encoder"].inverse_transform([idx])[0]
            confidence = round(float(probabilities[idx]) * 100, 2)
            recommendations.append({"crop": crop_name.capitalize(), "confidence": f"{confidence}%"})

        return {"status": "success", "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommender Error: {str(e)}")


@app.post("/api/predict-yield")
async def predict_yield(data: YieldPredictionRequest):
    if ml_artifacts["yield_model"] is None:
        raise HTTPException(status_code=503, detail="Yield model not loaded.")
    try:
        input_df = pd.DataFrame([{
            'Crop': data.Crop,
            'Season': data.Season,
            'State': data.State,
            'Area': data.Area,
            'Annual_Rainfall': data.Annual_Rainfall,
            'Fertilizer': data.Fertilizer,
            'Pesticide': data.Pesticide,
        }])
        processed = ml_artifacts["yield_preprocessor"].transform(input_df)
        raw_prediction = ml_artifacts["yield_model"].predict(processed)[0]
        yield_per_ha = round(max(0.0, float(raw_prediction)), 2)
        total_production = round(yield_per_ha * data.Area, 0)

        return {
            "status": "success",
            "yield_per_hectare": yield_per_ha,
            "unit": "tonnes per hectare",
            "total_estimated_production": total_production,
            "total_unit": "tonnes",
            "crop": data.Crop,
            "state": data.State,
            "area_ha": data.Area,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Yield Model Error: {str(e)}")


@app.post("/api/detect-disease")
async def detect_disease(file: UploadFile = File(...)):
    if ml_artifacts["vision_model"] is None:
        raise HTTPException(status_code=503, detail="Disease Detection model not loaded.")
    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes))
        if image.mode != "RGB":
            image = image.convert("RGB")

        model_input_shape = ml_artifacts["vision_model"].input_shape
        if isinstance(model_input_shape, tuple) and len(model_input_shape) >= 4:
            target_size = (model_input_shape[1], model_input_shape[2])
        else:
            target_size = (224, 224)

        image = image.resize(target_size)
        img_array = img_to_array(image)
        # Normalize to [0, 1] instead of [-1, 1] for better compatibility
        img_array = img_array / 255.0
        img_array = np.expand_dims(img_array, axis=0)

        # Get predictions with verbose output for debugging
        predictions = ml_artifacts["vision_model"].predict(img_array, verbose=0)
        
        # Debug output
        print(f"[DEBUG] Predictions for {file.filename}:")
        print(f"  Shape: {predictions.shape}, Min: {np.min(predictions[0]):.6f}, Max: {np.max(predictions[0]):.6f}")
        print(f"  Mean: {np.mean(predictions[0]):.6f}, Std: {np.std(predictions[0]):.6f}")
        
        # Check if predictions are uniform (sign of a broken/untrained model)
        prediction_std = np.std(predictions[0])
        if prediction_std < 0.001:
            print(f"[WARNING] Model predictions are nearly uniform (std={prediction_std:.6f}) - model may be untrained!")
        
        # Get top 5 predictions
        top_5_indices = np.argsort(predictions[0])[-5:][::-1]
        print(f"  Top 5 classes:")
        for i, idx in enumerate(top_5_indices, 1):
            prob = predictions[0][idx] * 100
            class_name = ml_artifacts["vision_classes"][idx]
            print(f"    {i}. {class_name}: {prob:.2f}%")
        
        top_idx = int(np.argmax(predictions[0]))
        confidence = round(float(predictions[0][top_idx]) * 100, 2)
        raw_name = ml_artifacts["vision_classes"][top_idx]
        clean_name = raw_name.replace("___", " — ").replace("_", " ")

        top3_indices = predictions[0].argsort()[-3:][::-1]
        top3 = []
        for i in top3_indices:
            name = ml_artifacts["vision_classes"][i].replace("___", " — ").replace("_", " ")
            top3.append({"disease": name, "confidence": f"{round(float(predictions[0][i])*100, 2)}%"})

        return {
            "status": "success",
            "filename": file.filename,
            "diagnosis": clean_name,
            "confidence": f"{confidence}%",
            "top_3_diagnoses": top3,
        }
    except Exception as e:
        print(f"[ERROR] Disease detection failed: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Vision AI Error: {str(e)}")


@app.post("/api/chat")
async def chat(data: ChatRequest):
    try:
        if GEMINI_API_KEY:
            # The Smart List: Updated to perfectly match your available models!
            models_to_try = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest"]
            last_error = ""

            for model_name in models_to_try:
                try:
                    temp_model = genai.GenerativeModel(
                        model_name=model_name,
                        system_instruction=AGRIGROW_SYSTEM_INSTRUCTION
                    )
                    response = temp_model.generate_content(data.prompt)
                    
                    return {
                        "status": "success", 
                        "reply": response.text, 
                        "mode": f"gemini-ai ({model_name})"
                    }
                except Exception as e:
                    last_error = str(e)
                    if "API_KEY_INVALID" in last_error or "403" in last_error or "400" in last_error:
                        break 
                    continue 
            
            print(f"⚠️ Gemini API Error: {last_error}")
            
        fallback_reply = get_fallback_response(data.prompt)
        return {"status": "fallback", "reply": fallback_reply, "mode": "offline-fallback"}
        
    except Exception as e:
        fallback_reply = get_fallback_response(data.prompt)
        return {"status": "fallback", "reply": fallback_reply, "mode": "offline-fallback", "error": str(e)}

if __name__ == "__main__":
    port = int(os.getenv("API_PORT", "8001"))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=False,
        log_level="info"
    )