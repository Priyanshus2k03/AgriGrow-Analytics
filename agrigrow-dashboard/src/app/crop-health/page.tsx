"use client";

import { useState } from "react";
import { predictHealth, type FarmData, type HealthResult } from "@/lib/api";
import { HeartPulse, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

// Using the same 22 crops from Recommender to populate dropdown
const CROP_OPTIONS = [
  "apple", "banana", "blackgram", "chickpea", "coconut", "coffee", "cotton", "grapes", "jute", "kidneybeans", "lentil", "maize", "mango", "mothbeans", "mungbean", "muskmelon", "orange", "papaya", "pigeonpeas", "pomegranate", "rice", "watermelon"
];

const SLIDER_FIELDS: Array<{
  key: keyof FarmData;
  label: string;
  min: string;
  max: string;
  step: string;
  unit: string;
}> = [
  { key: "NDVI", label: "NDVI", min: "0", max: "1", step: "0.01", unit: "" },
  { key: "SAVI", label: "SAVI", min: "0", max: "1", step: "0.01", unit: "" },
  { key: "Chlorophyll_Content", label: "Chlorophyll Content", min: "0", max: "60", step: "0.1", unit: "μg/cm²" },
  { key: "Leaf_Area_Index", label: "Leaf Area Index", min: "0", max: "10", step: "0.1", unit: "m²/m²" },
  { key: "Canopy_Coverage", label: "Canopy Coverage", min: "0", max: "100", step: "1", unit: "%" },
  { key: "Temperature", label: "Temperature", min: "5", max: "45", step: "0.1", unit: "°C" },
  { key: "Humidity", label: "Humidity", min: "10", max: "100", step: "1", unit: "%" },
  { key: "Rainfall", label: "Rainfall", min: "0", max: "500", step: "1", unit: "mm" },
  { key: "Wind_Speed", label: "Wind Speed", min: "0", max: "50", step: "0.1", unit: "km/h" },
  { key: "Soil_Moisture", label: "Soil Moisture", min: "0", max: "100", step: "0.1", unit: "%" },
  { key: "Soil_pH", label: "Soil pH", min: "3.5", max: "9.5", step: "0.1", unit: "" },
  { key: "Organic_Matter", label: "Organic Matter", min: "0", max: "10", step: "0.1", unit: "%" },
  { key: "Elevation_Data", label: "Elevation_Data", min: "0", max: "3000", step: "1", unit: "m" },
  { key: "Field_Boundaries", label: "Field Boundaries (Count)", min: "0", max: "10", step: "1", unit: "" },
  { key: "Pest_Hotspots", label: "Pest Hotspots", min: "0", max: "20", step: "1", unit: "Count" },
  { key: "Weed_Coverage", label: "Weed Coverage", min: "0", max: "100", step: "1", unit: "%" },
  { key: "Expected_Yield", label: "Expected Yield", min: "0", max: "20", step: "0.1", unit: "tons/ha" },
  { key: "Water_Flow", label: "Water Flow", min: "0", max: "100", step: "0.1", unit: "L/s" },
];

export default function CropHealthPage() {
  const [form, setForm] = useState<Record<string, string | number>>({
    Crop_Type: CROP_OPTIONS[0],
    NDVI: 0.5,
    SAVI: 0.5,
    Chlorophyll_Content: 30,
    Leaf_Area_Index: 5,
    Canopy_Coverage: 50,
    Temperature: 25,
    Humidity: 60,
    Rainfall: 100,
    Wind_Speed: 10,
    Soil_Moisture: 40,
    Soil_pH: 6.5,
    Organic_Matter: 3,
    Elevation_Data: 100,
    Field_Boundaries: 4,
    Crop_Stress_Indicator: 0,
    Pest_Hotspots: 2,
    Weed_Coverage: 10,
    Pest_Damage: 0,
    Crop_Growth_Stage: 3,
    Expected_Yield: 5,
    Water_Flow: 20,
    Drainage_Features: 1,
  });
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HealthResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await predictHealth(form as unknown as FarmData);
      setResult(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const isHealthy = result?.prediction_code === 1;

  return (
    <div className="max-w-5xl mx-auto space-y-6 ag-animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
          <HeartPulse className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ag-text">Crop Health Monitor</h1>
          <p className="text-sm text-ag-text-muted">Analyze your farm data to predict crop health status</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="ag-card p-6">
        
        {/* Dropdown Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-4 pb-6 border-b border-ag-border">
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Crop Type
             </label>
             <select
                value={form.Crop_Type}
                onChange={(e) => setForm({ ...form, Crop_Type: e.target.value })}
                className="ag-input"
             >
                {CROP_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Stress Flag (0/1)
             </label>
             <select
                value={form.Crop_Stress_Indicator}
                onChange={(e) => setForm({ ...form, Crop_Stress_Indicator: parseInt(e.target.value) })}
                className="ag-input"
             >
                <option value={0}>0 - No</option>
                <option value={1}>1 - Yes</option>
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Pest Damage (0/1)
             </label>
             <select
                value={form.Pest_Damage}
                onChange={(e) => setForm({ ...form, Pest_Damage: parseInt(e.target.value) })}
                className="ag-input"
             >
                <option value={0}>0 - No</option>
                <option value={1}>1 - Yes</option>
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Growth Stage
             </label>
             <select
                value={form.Crop_Growth_Stage}
                onChange={(e) => setForm({ ...form, Crop_Growth_Stage: parseInt(e.target.value) })}
                className="ag-input"
             >
                {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>Stage {v}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Drainage Features
             </label>
             <select
                value={form.Drainage_Features}
                onChange={(e) => setForm({ ...form, Drainage_Features: parseInt(e.target.value) })}
                className="ag-input"
             >
                <option value={0}>0 - No</option>
                <option value={1}>1 - Yes</option>
             </select>
          </div>
        </div>

        {/* Sliders Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {SLIDER_FIELDS.map((f) => (
             <div key={f.key}>
              <div className="flex justify-between items-center mb-1.5">
                 <label className="block text-xs font-semibold text-ag-text-muted uppercase tracking-wide">
                   {f.label}
                 </label>
                 <span className="text-sm font-bold text-ag-primary">
                    {form[f.key]} {f.unit}
                 </span>
              </div>
              <input
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={form[f.key]}
                 onChange={(e) => setForm({ ...form, [f.key]: parseFloat(e.target.value) })}
                className="w-full accent-ag-primary"
              />
            </div>
          ))}
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="ag-btn-primary mt-8 flex items-center gap-2"
        >
          {loading ? <Loader2 className="w-5 h-5 ag-spin" /> : <HeartPulse className="w-5 h-5" />}
          {loading ? "Analyzing…" : "Analyze Crop Health"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="ag-alert-danger p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-ag-danger flex-shrink-0 mt-0.5" />
          <p className="text-sm text-ag-danger">{error}</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div
          className={`p-6 rounded-2xl border-2 flex items-center gap-4 ag-animate-in ${
            isHealthy
              ? "bg-ag-success-light border-ag-success"
              : "bg-ag-danger-light border-ag-danger"
          }`}
        >
          {isHealthy ? (
            <CheckCircle2 className="w-12 h-12 text-ag-success flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-12 h-12 text-ag-danger flex-shrink-0" />
          )}
          <div>
            <h2 className={`text-2xl font-bold ${isHealthy ? "text-ag-success" : "text-ag-danger"}`}>
              {result.farm_status}
            </h2>
            <p className="text-sm text-ag-text-muted mt-1">
              Prediction Code: {result.prediction_code} — {isHealthy ? "No immediate action required." : "Immediate attention recommended."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
