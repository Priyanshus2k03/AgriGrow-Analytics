"use client";

import { useState } from "react";
import {
  recommendCrop,
  type CropRecommendationRequest,
  type CropRecommendation,
} from "@/lib/api";
import { Wheat, Loader2, AlertTriangle, Trophy, Medal, Award } from "lucide-react";

const FIELDS: {
  key: keyof CropRecommendationRequest;
  label: string;
  min: string;
  max: string;
  step: string;
  unit: string;
}[] = [
  { key: "N", label: "Nitrogen (N)", min: "0", max: "150", step: "1", unit: "mg/kg" },
  { key: "P", label: "Phosphorus (P)", min: "0", max: "150", step: "1", unit: "mg/kg" },
  { key: "K", label: "Potassium (K)", min: "0", max: "250", step: "1", unit: "mg/kg" },
  { key: "Temperature", label: "Temperature", min: "5", max: "45", step: "0.1", unit: "°C" },
  { key: "Humidity", label: "Humidity", min: "10", max: "100", step: "0.1", unit: "%" },
  { key: "Soil_pH", label: "Soil pH", min: "3.5", max: "9.5", step: "0.01", unit: "" },
  { key: "Rainfall", label: "Rainfall", min: "10", max: "300", step: "1", unit: "mm" },
];

const RANK_ICONS = [Trophy, Medal, Award];
const RANK_COLORS = [
  "from-yellow-400 to-amber-500",
  "from-gray-300 to-gray-400",
  "from-amber-600 to-orange-700",
];

export default function CropRecommendPage() {
  const [form, setForm] = useState<Record<string, number>>({
    N: 50,
    P: 50,
    K: 50,
    Temperature: 25,
    Humidity: 60,
    Soil_pH: 6.5,
    Rainfall: 100,
  });
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<CropRecommendation[]>([]);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResults([]);
    try {
      const res = await recommendCrop(form as unknown as CropRecommendationRequest);
      setResults(res.recommendations);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 ag-animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
          <Wheat className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ag-text">Smart Crop Recommender</h1>
          <p className="text-sm text-ag-text-muted">Enter soil & weather data to get AI-powered crop suggestions</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="ag-card p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FIELDS.map((f) => (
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
        <button type="submit" disabled={loading} className="ag-btn-primary mt-8 flex items-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 ag-spin" /> : <Wheat className="w-5 h-5" />}
          {loading ? "Analyzing…" : "Get Recommendations"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="ag-alert-danger p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-ag-danger flex-shrink-0 mt-0.5" />
          <p className="text-sm text-ag-danger">{error}</p>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-4 ag-animate-in">
          <h2 className="text-lg font-bold text-ag-text">Top 3 Recommended Crops</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {results.map((r, i) => {
              const Icon = RANK_ICONS[i] || Award;
              const gradient = RANK_COLORS[i] || RANK_COLORS[2];
              return (
                <div
                  key={i}
                  className="ag-card p-6 text-center relative overflow-hidden"
                  style={{ animationDelay: `${i * 120}ms` }}
                >
                  {i === 0 && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-400 to-amber-500" />
                  )}
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mx-auto mb-4`}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-xs font-bold text-ag-text-muted uppercase tracking-wider mb-1">
                    {i === 0 ? "Best Match" : i === 1 ? "2nd Choice" : "3rd Choice"}
                  </p>
                  <h3 className="text-xl font-bold text-ag-text mb-2">{r.crop}</h3>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ag-primary-light">
                    <span className="text-sm font-bold text-ag-primary">{r.confidence}</span>
                    <span className="text-xs text-ag-text-muted">confidence</span>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-4 h-2 bg-ag-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-ag-primary to-ag-success rounded-full transition-all duration-1000"
                      style={{ width: r.confidence }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
