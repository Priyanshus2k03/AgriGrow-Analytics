from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import joblib
import uvicorn
import os

# 1. Initialize the FastAPI app
app = FastAPI(title="AgriGrow Intelligence API", version="1.0")

# 2. Configure CORS — Allow all origins for local development & demo
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],       # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],       # Allow all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],       # Allow all headers
)

# 3. Load the Production Artifacts globally so they only load once at startup
#    We store them in a dict so we can check availability before predicting.
ml_artifacts = {
    "preprocessor": None,
    "model": None,
    "rec_model": None,
    "rec_scaler": None,
    "rec_encoder": None,
}

PREPROCESSOR_PATH = os.path.join(os.path.dirname(__file__), 'artifacts', 'preprocessor.pkl')
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'final', 'crop_health_rf_model.pkl')
REC_MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'artifacts', 'recommender', 'crop_recommender_model.pkl')
REC_SCALER_PATH = os.path.join(os.path.dirname(__file__), '..', 'artifacts', 'recommender', 'crop_scaler.pkl')
REC_ENCODER_PATH = os.path.join(os.path.dirname(__file__), '..', 'artifacts', 'recommender', 'crop_label_encoder.pkl')

try:
    ml_artifacts["preprocessor"] = joblib.load(PREPROCESSOR_PATH)
    ml_artifacts["model"] = joblib.load(MODEL_PATH)
    
    ml_artifacts["rec_model"] = joblib.load(REC_MODEL_PATH)
    ml_artifacts["rec_scaler"] = joblib.load(REC_SCALER_PATH)
    ml_artifacts["rec_encoder"] = joblib.load(REC_ENCODER_PATH)
    print("✅ ML artifacts loaded successfully.")
except FileNotFoundError as e:
    print(f"⚠️  ML artifact file not found — predictions will be unavailable. Missing: {e}")
except Exception as e:
    print(f"⚠️  Error loading ML artifacts: {e}")

# 4. Define the Expected JSON Payload strictly using Pydantic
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
    Soil_pH: float
    Soil_Moisture: float
    Organic_Matter: float
    Temperature: float
    Humidity: float
    Rainfall: float

class YieldPredictionRequest(BaseModel):
    Crop_Type: str
    Area_ha: float
    Temperature: float
    Humidity: float
    Rainfall: float
    Soil_Moisture: float
    Soil_pH: float
    Organic_Matter: float

class ChatRequest(BaseModel):
    prompt: str

# 5. Crop Health Prediction Endpoint
@app.post("/api/predict-health")
async def predict_crop_health(data: FarmData):
    # Guard: ensure ML artifacts were loaded at startup
    if ml_artifacts["preprocessor"] is None or ml_artifacts["model"] is None:
        raise HTTPException(
            status_code=503,
            detail="ML model is not loaded. Ensure preprocessor.pkl and crop_health_rf_model.pkl exist in the correct paths."
        )
    try:
        # Convert incoming JSON payload to a dictionary, then to a Pandas DataFrame
        input_data = pd.DataFrame([data.model_dump()])

        # Transform data using our saved StandardScaler & OneHotEncoder
        processed_input = ml_artifacts["preprocessor"].transform(input_data)

        # Make inference
        prediction = ml_artifacts["model"].predict(processed_input)[0]

        # Format the response
        status = "Healthy" if prediction == 1 else "Stressed - Action Required"

        return {
            "status": "success",
            "prediction_code": int(prediction),
            "farm_status": status
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 6. Crop Recommendation Endpoint
@app.post("/api/recommend-crop")
async def recommend_crop(data: CropRecommendationRequest):
    """
    Uses the trained classification model to recommend the top 3 crops based on environmental parameters.
    """
    if ml_artifacts["rec_model"] is None or ml_artifacts["rec_scaler"] is None or ml_artifacts["rec_encoder"] is None:
        raise HTTPException(
            status_code=503,
            detail="Recommender model artifacts are not loaded. Ensure the model files exist."
        )

    try:
        # Extract strictly the features the model was trained on
        # MUST match the exact order: Temp, Humidity, Rain, Moisture, pH, Organic Matter
        features = [[
            data.Temperature, 
            data.Humidity, 
            data.Rainfall, 
            data.Soil_Moisture, 
            data.Soil_pH, 
            data.Organic_Matter
        ]]
        
        # 1. Scale the raw numbers
        scaled_features = ml_artifacts["rec_scaler"].transform(features)
        
        # 2. Get the probabilities for ALL crops
        probabilities = ml_artifacts["rec_model"].predict_proba(scaled_features)[0]
        
        # 3. We need to get the top 3 probabilities and their indices.
        top_3_indices = probabilities.argsort()[-3:][::-1]
        
        recommendations = []
        for idx in top_3_indices:
            crop_name = ml_artifacts["rec_encoder"].inverse_transform([idx])[0]
            confidence_val = float(probabilities[idx])
            recommendations.append({"crop": crop_name, "confidence": confidence_val})
        
        return {
            "status": "success",
            "recommendations": recommendations,
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 7. Yield Prediction Endpoint
@app.post("/api/predict-yield")
async def predict_yield(data: YieldPredictionRequest):
    """
    Simulates a regression model to estimate crop yield in kg/ha based on environmental parameters and area.
    """
    # In Phase 2, this will use the trained regression model.
    # For now, return a mock continuous value based loosely on crop type and area.
    base_yield = 3500.0  # base kg per hectare
    
    # Simple simulated variation
    if data.Crop_Type.lower() == 'wheat':
        base_yield *= 1.1
    elif data.Crop_Type.lower() == 'maize':
        base_yield *= 1.3
        
    estimated_yield = round(base_yield * data.Area_ha, 2)
    
    return {
        "status": "success",
        "estimated_yield_kg": estimated_yield,
        "area_ha": data.Area_ha,
        "crop_type": data.Crop_Type
    }

# 8. Disease Detection Endpoint
# This endpoint accepts a leaf image upload and returns a mock response simulating a CNN model.
# NOTE: Requires 'python-multipart' package — install via: pip install python-multipart
@app.post("/api/detect-disease")
async def detect_disease(file: UploadFile = File(...)):
    """
    Phase 2 stub — accepts a leaf image and returns a mock PlantVillage CNN detection result.
    """
    # Validate that the uploaded file is an image
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file must be an image.")

    # --- PHASE 2: Replace mock below with actual model inference ---
    mock_result = {
        "status": "success",
        "filename": file.filename,
        "disease": "Tomato Early Blight",
        "confidence": 0.92,
        "treatment_recommendation": "Apply organic copper fungicide and ensure proper plant spacing for airflow."
    }
    return mock_result

# 9. AI Chatbot Integration Endpoint
@app.post("/api/chat")
async def chat_with_agrigrow(data: ChatRequest):
    """
    Integrates an external LLM to act as an agricultural assistant.
    """
    # TODO: Insert API Key and set up the actual LLM call here (e.g., Google Gemini, OpenAI)
    
    prompt = data.prompt.strip().lower()
    
    # Mock fallback logic for immediate frontend building
    mock_response = "I understand you have a question. To resolve this, ensure you check your local soil pH and consider adjusting irrigation schedules. If this is about a specific nutrient deficiency, applying a balanced NPK fertilizer often helps."
    
    if "nitrogen" in prompt or "yellow" in prompt:
        mock_response = "For nitrogen deficiency, which often causes yellowing of older leaves, apply a nitrogen-rich fertilizer like urea or ammonium sulfate, or consider planting nitrogen-fixing cover crops like legumes."
    elif "pest" in prompt or "bug" in prompt:
        mock_response = "For pests, first identify the specific insect. Often, neem oil or insecticidal soap is a great organic first step."
    
    return {
        "status": "success",
        "response": mock_response
    }

# 10. Health check endpoint
@app.get("/")
def read_root():
    return {"message": "AgriGrow ML Backend is live."}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

