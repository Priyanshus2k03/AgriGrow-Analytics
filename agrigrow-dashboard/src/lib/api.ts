const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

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

export interface RecommendResult {
  status?: string;
  recommendations?: Array<{ crop: string; confidence: string }>;
  error?: string;
}

export async function recommendCrop(data: CropRecommendationRequest): Promise<RecommendResult> {
  try {
    const res = await request<RecommendResult>('/api/recommend-crop', {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  } catch (error: any) {
    return { error: error.message || "Failed to recommend crop" };
  }
}

// --- Crop Health Monitor ---
export interface HealthRequest {
  NDVI: number;
  SAVI: number;
  EVI: number;
  Chlorophyll_Content: number;
  Leaf_Area_Index: number;
  Canopy_Coverage: number;
  Temperature: number;
  Humidity: number;
  Rainfall: number;
  Wind_Speed: number;
  Soil_Moisture: number;
  Soil_pH: number;
  Organic_Matter: number;
  Pest_Damage: number;
  Weed_Coverage: number;
  Crop_Growth_Stage: number; // 1-7
  Crop_Type: string;
}

export interface HealthResult {
  status?: string;
  health_status?: string;
  confidence?: number;
  ndvi_interpretation?: string;
  key_concern?: string;
  error?: string;
}

export async function predictHealth(data: HealthRequest): Promise<HealthResult> {
  try {
    const res = await request<HealthResult>('/api/predict-health', {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  } catch (error: any) {
    return { error: error.message || "Failed to predict health" };
  }
}

// --- Yield Forecast ---
export interface YieldRequest {
  Crop: string;
  Season: string;
  State: string;
  Area: number;
  Annual_Rainfall: number;
  Fertilizer: number;
  Pesticide: number;
}

export interface YieldResult {
  status?: string;
  total_estimated_production?: number;
  yield_per_hectare?: number;
  error?: string;
}

export async function predictYield(data: YieldRequest): Promise<YieldResult> {
  try {
    const res = await request<YieldResult>('/api/predict-yield', {
      method: "POST",
      body: JSON.stringify(data),
    });
    return res;
  } catch (error: any) {
    return { error: error.message || "Failed to predict yield" };
  }
}

// --- Disease Detection ---
export interface DiseaseResult {
  status?: string;
  diagnosis?: string;
  confidence?: string;
  error?: string;
}

export async function detectDisease(file: File): Promise<DiseaseResult> {
  try {
    const formData = new FormData();
    formData.append("file", file, file.name || "upload.jpg");
    const res = await fetch(`${API_BASE}/api/detect-disease`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || "Disease detection failed");
    }
    return await res.json();
  } catch (error: any) {
    return { error: error.message || "Failed to detect disease" };
  }
}

// --- Chatbot ---
export interface ChatResult {
  status?: string;
  reply?: string;
  mode?: string;
  error?: string;
}

export async function sendChatMessage(prompt: string): Promise<ChatResult> {
  try {
    const res = await request<ChatResult>('/api/chat', {
      method: "POST",
      body: JSON.stringify({ prompt }),
    });
    return res;
  } catch (error: any) {
    return { error: error.message || "Failed to send message" };
  }
}
