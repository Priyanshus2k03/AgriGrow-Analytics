const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "API request failed");
  }
  return res.json();
}

// --- Crop Health ---
export interface FarmData {
  Field_Boundaries: number;
  Elevation_Data: number;
  Canopy_Coverage: number;
  NDVI: number;
  SAVI: number;
  Chlorophyll_Content: number;
  Leaf_Area_Index: number;
  Crop_Stress_Indicator: number;
  Temperature: number;
  Humidity: number;
  Rainfall: number;
  Wind_Speed: number;
  Soil_Moisture: number;
  Soil_pH: number;
  Organic_Matter: number;
  Pest_Hotspots: number;
  Weed_Coverage: number;
  Pest_Damage: number;
  Crop_Growth_Stage: number;
  Expected_Yield: number;
  Crop_Type: string;
  Water_Flow: number;
  Drainage_Features: number;
}

export interface HealthResult {
  status: string;
  prediction_code: number;
  farm_status: string;
}

export function predictHealth(data: FarmData) {
  return request<HealthResult>("/api/predict-health", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Crop Recommendation ---
export interface CropRecommendationRequest {
  N: number;
  P: number;
  K: number;
  Temperature: number;
  Humidity: number;
  Soil_pH: number;
  Rainfall: number;
}

export interface CropRecommendation {
  crop: string;
  confidence: string;
}

export interface RecommendResult {
  status: string;
  recommendations: CropRecommendation[];
}

export function recommendCrop(data: CropRecommendationRequest) {
  return request<RecommendResult>("/api/recommend-crop", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Yield Prediction ---
export interface YieldPredictionRequest {
  Crop: string;
  Season: string;
  State: string;
  Area: number;
  Annual_Rainfall: number;
  Fertilizer: number;
  Pesticide: number;
}

export interface YieldResult {
  status: string;
  estimated_production_metric_tons: number;
  area_ha: number;
  crop: string;
  state: string;
  message: string;
}

export function predictYield(data: YieldPredictionRequest) {
  return request<YieldResult>("/api/predict-yield", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// --- Disease Detection ---
export interface DiseaseResult {
  status: string;
  filename: string;
  diagnosis: string;
  confidence: string;
  message: string;
}

export async function detectDisease(file: File): Promise<DiseaseResult> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/api/detect-disease`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Disease detection failed");
  }
  return res.json();
}

// --- Chat ---
export interface ChatResult {
  status: string;
  agent_name: string;
  response: string;
  is_fallback: boolean;
}

export function chat(prompt: string) {
  return request<ChatResult>("/api/chat", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}
