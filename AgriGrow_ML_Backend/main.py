from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pandas as pd
import joblib
import uvicorn
import os

# --- NEW VISION IMPORTS ---
import numpy as np
from PIL import Image
import io
import json
import tensorflow as tf
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.image import img_to_array

# --- GENAI IMPORTS ---
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables from .env file
load_dotenv()

# ==========================================
# 🛑 SET YOUR GEMINI API KEY IN .env FILE
# ==========================================
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "AIzaSyCLH4tsmsPD3olMqm7sOlL0Yg6tgjX0jUs")

# --- Define the Strict AI Persona (Guardrails) ---
AGRIGROW_SYSTEM_INSTRUCTION = """
You are the 'AgriGrow Intelligence Assistant', an expert AI agronomist built exclusively to help farmers and agricultural engineers. 
Your tone is professional, highly knowledgeable, and empathetic to the struggles of farming.

CRITICAL RULES:
1. You MUST ONLY answer questions related to agriculture, farming, crop disease, soil health, yield optimization, weather impacts on crops, and agricultural economics.
2. If the user asks you anything outside of agriculture (e.g., coding, general math, history, writing a poem, pop culture), you MUST politely decline and state that you are the AgriGrow Assistant and only handle agricultural queries.
3. Keep your answers concise, structured (use bullet points), and highly actionable.
4. Never advise on human medical emergencies. If a user asks about pesticide poisoning, tell them to contact emergency medical services immediately.
"""

# --- Dual-Mode: Offline Agriculture Fallback Responses ---
AGRICULTURE_FALLBACK_RESPONSES = {
    "nitrogen": (
        "Based on your description, yellowing of older leaves often indicates a Nitrogen deficiency. "
        "Applying a balanced fertilizer like Urea (46-0-0) at 50-100 kg/ha or using organic sources like composted manure is a highly effective recommendation to restore leaf growth and chlorophyll."
    ),
    "phosphorus": (
        "Stunted growth and purplish leaves frequently point to a Phosphorus deficiency. "
        "To promote root development and flowering, you can apply DAP (18-46-0) or bone meal. Keeping your soil pH between 6.0-7.0 also helps maximize nutrient availability."
    ),
    "potassium": (
        "If you notice leaf-edge browning or scorch, it usually suggests a Potassium deficiency. "
        "Applying MOP (Muriate of Potash) at 40-80 kg/ha is a great way to strengthen disease resistance and improve your crop's water regulation."
    ),
    "pest": (
        "For effective pest management, I strongly recommend an Integrated Pest Management (IPM) approach. "
        "This includes biological controls like natural predators, cultural practices such as crop rotation, and using neem-based sprays before resorting to synthetic pesticides."
    ),
    "disease": (
        "Managing crop disease requires identifying the root cause. Fungal issues typically respond well to copper-based fungicides, while bacterial infections require removing the affected plants. "
        "For an immediate diagnosis, I highly recommend uploading a photo of your plant to our Disease Vision AI tool!"
    ),
    "soil": (
        "Maintaining excellent soil health relies heavily on organic matter and balanced pH, which is typically ideal between 6.0 and 7.5. "
        "I suggest adding compost or green manure regularly and practicing crop rotation to prevent nutrient depletion."
    ),
    "irrigation": (
        "Optimizing irrigation is key to healthy crops. Drip irrigation can save up to 60% of water compared to traditional flood methods. "
        "Try to water during the early morning or late evening to reduce evaporation, especially during critical flowering stages."
    ),
    "weather": (
        "Weather shifts directly impact crop planning. Always check short-term forecasts before sowing or spraying. "
        "If heavy rain is expected, make sure to clear your drainage channels. You can also utilize our Yield Forecaster to evaluate how different rainfall scenarios might affect your yield."
    ),
    "yield": (
        "Maximizing yield starts with high-quality, certified seeds and timely sowing aligned with your local agricultural calendar. "
        "Applying a balanced NPK ratio tailored to soil tests will give the best results. Feel free to use our precise Yield Forecaster tool to run some scenario analyses!"
    ),
    "organic": (
        "Transitioning to organic farming is an excellent long-term strategy. Focus on vermicompost, bio-fertilizers, and natural pest controls like neem oil. "
        "Keep in mind that formal certification typically requires 2-3 years of chemical-free practice, but the long-term soil benefits are substantial."
    ),
    "fertilizer": (
        "A proper soil test is the best foundation for any fertilizer application. "
        "Instead of heavy, single doses, splitting the application—such as 50% basal and 25% at subsequent growth stages—prevents runoff and maximizes crop uptake."
    ),
    "harvest": (
        "For the best harvest outcomes, monitoring grain moisture is critical. Wheat should ideally be around 12-14% and rice at 20-22%. "
        "Ensure prompt drying within 24 hours to reach safe storage moisture levels and prevent mold damage."
    ),
    "water": (
        "Efficient water management is increasingly vital today. Incorporating rainwater harvesting and employing mulching can cut soil evaporation by up to 30%. "
        "Monitoring crop water requirements helps schedule precision, deficit irrigation effectively."
    ),
    "crop": (
        "Selecting the right crop fundamentally depends on your specific agro-climatic zone and soil profile. "
        "Practicing rotation involving legumes helps naturally fix soil nutrients. I suggest consulting our Crop Recommender tool for a data-driven evaluation of exactly what will thrive in your field!"
    ),
}

DEFAULT_FALLBACK = (
    "I'm your AgriGrow Intelligence Assistant, ready to help with any agricultural questions you have. I specialize in:\n"
    "• Soil health & targeted fertilization strategies\n"
    "• Specific pest & disease identification and management\n"
    "• Irrigation scheduling & overall water management\n"
    "• Advanced crop recommendations & yield optimization\n"
    "• Best practices for transitioning to organic farming\n\n"
    "Could you provide some more details or ask a specific question regarding your farm? I'll do my best to provide a professional, actionable diagnosis. "
    "You can also explore our specialized predictive tools like the Crop Health Monitor or our Vision AI for immediate analysis."
)

def get_fallback_response(prompt: str) -> str:
    """Keyword-match the user prompt to return a relevant offline agriculture response."""
    prompt_lower = prompt.lower()
    for keyword, response in AGRICULTURE_FALLBACK_RESPONSES.items():
        if keyword in prompt_lower:
            return response
    return DEFAULT_FALLBACK

# 1. Initialize the FastAPI app
app = FastAPI(title="AgriGrow Intelligence API", version="1.0")

# 2. Configure CORS — Allow all origins for local development & demo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],       # Allow all HTTP methods
    allow_headers=["*"],       # Allow all headers
)

# 3. Load the Production Artifacts globally
ml_artifacts = {
    "preprocessor": None,
    "model": None,
    "rec_model": None,
    "rec_scaler": None,
    "rec_encoder": None,
    "yield_model": None,
    "yield_preprocessor": None,
    "vision_model": None,       
    "vision_classes": None      
}

BASE_DIR = os.path.dirname(__file__)

PREPROCESSOR_PATH = os.path.join(BASE_DIR, 'crop_health', 'preprocessor.pkl')
MODEL_PATH = os.path.join(BASE_DIR, 'crop_health', 'crop_health_rf_model.pkl')
REC_MODEL_PATH = os.path.join(BASE_DIR, 'crop_recommendation', 'crop_recommender_model.pkl')
REC_SCALER_PATH = os.path.join(BASE_DIR, 'crop_recommendation', 'crop_scaler.pkl')
REC_ENCODER_PATH = os.path.join(BASE_DIR, 'crop_recommendation', 'crop_label_encoder.pkl')
YIELD_MODEL_PATH = os.path.join(BASE_DIR, 'yield_prediction', 'yield_xgboost_model.pkl')
YIELD_PREPROCESSOR_PATH = os.path.join(BASE_DIR, 'yield_prediction', 'yield_preprocessor.pkl')
VISION_MODEL_PATH = os.path.join(BASE_DIR, 'disease_detection', 'disease_cnn_model.h5')
VISION_CLASSES_PATH = os.path.join(BASE_DIR, 'disease_detection', 'disease_classes.json')

try:
    ml_artifacts["preprocessor"] = joblib.load(PREPROCESSOR_PATH)
    ml_artifacts["model"] = joblib.load(MODEL_PATH)
    ml_artifacts["rec_model"] = joblib.load(REC_MODEL_PATH)
    ml_artifacts["rec_scaler"] = joblib.load(REC_SCALER_PATH)
    ml_artifacts["rec_encoder"] = joblib.load(REC_ENCODER_PATH)
    ml_artifacts["yield_model"] = joblib.load(YIELD_MODEL_PATH)
    ml_artifacts["yield_preprocessor"] = joblib.load(YIELD_PREPROCESSOR_PATH)
    ml_artifacts["vision_model"] = load_model(VISION_MODEL_PATH)
    with open(VISION_CLASSES_PATH, 'r') as f:
        ml_artifacts["vision_classes"] = json.load(f)
        
    print("✅ All ML and Deep Learning artifacts loaded successfully.")
except FileNotFoundError as e:
    print(f"⚠️  ML artifact file not found — predictions will be unavailable. Missing: {e}")
except Exception as e:
    print(f"⚠️  Error loading ML artifacts: {e}")


# 4. Pydantic Schemas
class FarmData(BaseModel):
    Field_Boundaries: int
    Elevation_Data: float
    Canopy_Coverage: float
    NDVI: float
    SAVI: float
    Chlorophyll_Content: float
    Leaf_Area_Index: float
    Crop_Stress_Indicator: int
    Temperature: float
    Humidity: float
    Rainfall: float
    Wind_Speed: float
    Soil_Moisture: float
    Soil_pH: float
    Organic_Matter: float
    Pest_Hotspots: int
    Weed_Coverage: float
    Pest_Damage: int
    Crop_Growth_Stage: int
    Expected_Yield: float
    Crop_Type: str
    Water_Flow: float
    Drainage_Features: int

class CropRecommendationRequest(BaseModel):
    N: float = Field(..., description="Ratio of Nitrogen content in soil")
    P: float = Field(..., description="Ratio of Phosphorous content in soil")
    K: float = Field(..., description="Ratio of Potassium content in soil")
    Temperature: float
    Humidity: float
    Soil_pH: float = Field(..., description="Soil pH value")
    Rainfall: float

class YieldPredictionRequest(BaseModel):
    Crop: str = Field(..., description="e.g., 'Wheat', 'Sugarcane', 'Cotton'")
    Season: str = Field(..., description="e.g., 'Kharif', 'Rabi', 'Whole Year'")
    State: str = Field(..., description="e.g., 'Punjab', 'Maharashtra'")
    Area: float = Field(..., description="Total land area in hectares")
    Annual_Rainfall: float = Field(..., description="Annual rainfall in mm")
    Fertilizer: float = Field(..., description="Total fertilizer used in kg")
    Pesticide: float = Field(..., description="Total pesticide used in kg")

class ChatRequest(BaseModel):
    prompt: str


# 5. Crop Health Prediction Endpoint
@app.post("/api/predict-health")
async def predict_crop_health(data: FarmData):
    if ml_artifacts["preprocessor"] is None or ml_artifacts["model"] is None:
        raise HTTPException(status_code=503, detail="ML model is not loaded.")
    try:
        input_data = pd.DataFrame([data.model_dump()])
        processed_input = ml_artifacts["preprocessor"].transform(input_data)
        prediction = ml_artifacts["model"].predict(processed_input)[0]
        status = "Healthy" if prediction == 1 else "Stressed - Action Required"

        return {"status": "success", "prediction_code": int(prediction), "farm_status": status}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 6. High-Precision Crop Recommendation Endpoint
@app.post("/api/recommend-crop")
async def recommend_crop(data: CropRecommendationRequest):
    if ml_artifacts["rec_model"] is None:
        raise HTTPException(status_code=503, detail="Recommender model not loaded.")
    try:
        features = [[data.N, data.P, data.K, data.Temperature, data.Humidity, data.Soil_pH, data.Rainfall]]
        scaled_features = ml_artifacts["rec_scaler"].transform(features)
        probabilities = ml_artifacts["rec_model"].predict_proba(scaled_features)[0]
        top_3_indices = probabilities.argsort()[-3:][::-1]
        
        recommendations = []
        for idx in top_3_indices:
            crop_name = ml_artifacts["rec_encoder"].inverse_transform([idx])[0]
            confidence_val = round(float(probabilities[idx]) * 100, 2)
            recommendations.append({"crop": crop_name.capitalize(), "confidence": f"{confidence_val}%"})
        
        return {"status": "success", "recommendations": recommendations}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 7. Real XGBoost Yield Prediction Endpoint
@app.post("/api/predict-yield")
async def predict_yield(data: YieldPredictionRequest):
    if ml_artifacts.get("yield_model") is None:
        raise HTTPException(status_code=503, detail="Yield model not loaded.")
    try:
        input_data = pd.DataFrame([{
            'Crop': data.Crop.strip().title(),
            'Season': data.Season.strip().title(),
            'State': data.State.strip().title(),
            'Area': data.Area,
            'Annual_Rainfall': data.Annual_Rainfall,
            'Fertilizer': data.Fertilizer,
            'Pesticide': data.Pesticide
        }])
        
        processed_input = ml_artifacts["yield_preprocessor"].transform(input_data)
        predicted_yield = ml_artifacts["yield_model"].predict(processed_input)[0]
        final_yield = max(0.0, round(float(predicted_yield), 2))
        
        return {
            "status": "success",
            "estimated_production_metric_tons": final_yield,
            "area_ha": data.Area,
            "crop": input_data.iloc[0]['Crop'],
            "state": input_data.iloc[0]['State'],
            "message": f"Based on historical data for {input_data.iloc[0]['State']}, this configuration is estimated to produce {final_yield} metric tons."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 8. Real Deep Learning Computer Vision Endpoint
@app.post("/api/detect-disease")
async def detect_disease(file: UploadFile = File(...)):
    if ml_artifacts.get("vision_model") is None:
        raise HTTPException(status_code=503, detail="Vision AI is currently offline.")
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes))
        if image.mode != "RGB":
            image = image.convert("RGB")
        image = image.resize((128, 128))
        
        img_array = img_to_array(image)
        img_array = np.expand_dims(img_array, axis=0)
        
        predictions = ml_artifacts["vision_model"].predict(img_array)
        winning_index = np.argmax(predictions[0])
        confidence = float(predictions[0][winning_index]) * 100
        disease_name = ml_artifacts["vision_classes"][winning_index]
        
        clean_name = disease_name.replace("___", " - ").replace("_", " ")
        
        return {
            "status": "success",
            "filename": file.filename,
            "diagnosis": clean_name,
            "confidence": f"{round(confidence, 2)}%",
            "message": f"Our Vision AI is {round(confidence, 2)}% confident this is {clean_name}."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Vision Processing Error: {str(e)}")


# 9. DUAL-MODE: GenAI Agent with Offline Fallback
@app.post("/api/chat")
async def chat_with_agrigrow(data: ChatRequest):
    # --- Attempt ONLINE mode (Gemini API) ---
    if GEMINI_API_KEY:
        try:
            genai.configure(api_key=GEMINI_API_KEY)

            models_to_try = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-pro"]
            response = None
            last_error = ""

            for model_name in models_to_try:
                try:
                    model = genai.GenerativeModel(
                        model_name=model_name,
                        system_instruction=AGRIGROW_SYSTEM_INSTRUCTION
                    )
                    response = model.generate_content(
                        data.prompt,
                        generation_config=genai.types.GenerationConfig(
                            temperature=0.3,
                            top_p=0.95,
                            max_output_tokens=500,
                        )
                    )
                    if response and response.text:
                        return {
                            "status": "success",
                            "agent_name": "AgriGrow Intelligence",
                            "response": response.text,
                            "is_fallback": False
                        }
                except Exception as model_err:
                    last_error = str(model_err)
                    error_str = last_error.lower()
                    # If it's a 404/429/500, skip to next model
                    if any(code in error_str for code in ["404", "429", "500", "not found", "quota", "resource exhausted", "internal"]):
                        continue
                    # For other errors (auth, invalid key), break immediately
                    break

            # All models failed — fall through to offline mode
            print(f"⚠️  Gemini API unavailable, using offline fallback. Last error: {last_error}")

        except Exception as e:
            print(f"⚠️  Gemini configuration error, using offline fallback: {e}")

    # --- OFFLINE mode (keyword-based fallback) ---
    fallback_reply = get_fallback_response(data.prompt)
    return {
        "status": "success",
        "agent_name": "AgriGrow Intelligence",
        "response": fallback_reply,
        "is_fallback": True
    }

# 10. Health check endpoint
@app.get("/")
def read_root():
    return {"message": "AgriGrow ML Backend is live."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)