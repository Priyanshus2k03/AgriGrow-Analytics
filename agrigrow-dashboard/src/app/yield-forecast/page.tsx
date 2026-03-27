"use client";

import { useState } from "react";
import {
  predictYield,
  type YieldPredictionRequest,
  type YieldResult,
} from "@/lib/api";
import { TrendingUp, Loader2, AlertTriangle, BarChart3, MapPin, Leaf } from "lucide-react";

const CROP_OPTIONS = ["Arecanut", "Arhar/Tur", "Bajra", "Banana", "Barley", "Black pepper", "Cardamom", "Cashewnut", "Castor seed", "Coconut ", "Coriander", "Cotton(lint)", "Cowpea(Lobia)", "Dry chillies", "Garlic", "Ginger", "Gram", "Groundnut", "Guar seed", "Horse-gram", "Jowar", "Jute", "Khesari", "Linseed", "Maize", "Masoor", "Mesta", "Moong(Green Gram)", "Moth", "Niger seed", "Oilseeds total", "Onion", "Other  Rabi pulses", "Other Cereals", "Other Kharif pulses", "Other Summer Pulses", "Peas & beans (Pulses)", "Potato", "Ragi", "Rapeseed &Mustard", "Rice", "Safflower", "Sannhamp", "Sesamum", "Small millets", "Soyabean", "Sugarcane", "Sunflower", "Sweet potato", "Tapioca", "Tobacco", "Turmeric", "Urad", "Wheat", "other oilseeds"];

const SEASON_OPTIONS = ["Autumn", "Kharif", "Rabi", "Summer", "Whole Year", "Winter"];

const STATE_OPTIONS = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

export default function YieldForecastPage() {
  const [form, setForm] = useState<Record<string, string | number>>({
    Crop: CROP_OPTIONS[0],
    Season: SEASON_OPTIONS[0],
    State: STATE_OPTIONS[0],
    Area: 50,
    Annual_Rainfall: 1000,
    Fertilizer: 1000,
    Pesticide: 50,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<YieldResult | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await predictYield(form as unknown as YieldPredictionRequest);
      setResult(res);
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
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
          <TrendingUp className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ag-text">Yield Forecaster</h1>
          <p className="text-sm text-ag-text-muted">XGBoost-powered crop production estimation</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="ag-card p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Crop
             </label>
             <select
                value={form.Crop}
                onChange={(e) => setForm({ ...form, Crop: e.target.value })}
                className="ag-input"
                required
             >
                {CROP_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                Season
             </label>
             <select
                value={form.Season}
                onChange={(e) => setForm({ ...form, Season: e.target.value })}
                className="ag-input"
                required
             >
                {SEASON_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
          <div>
             <label className="block text-xs font-semibold text-ag-text-muted mb-1.5 uppercase tracking-wide">
                State
             </label>
             <select
                value={form.State}
                onChange={(e) => setForm({ ...form, State: e.target.value })}
                className="ag-input"
                required
             >
                {STATE_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
             </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-4">
          <div>
             <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-ag-text-muted uppercase tracking-wide">
                  Area
                </label>
                <span className="text-sm font-bold text-ag-primary">{form.Area} hectares</span>
             </div>
             <input
                type="range"
                min="0.1"
                max="5000"
                step="0.1"
                value={form.Area}
                onChange={(e) => setForm({ ...form, Area: parseFloat(e.target.value) })}
                className="w-full accent-ag-primary"
             />
          </div>
          <div>
             <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-ag-text-muted uppercase tracking-wide">
                  Annual Rainfall
                </label>
                <span className="text-sm font-bold text-ag-primary">{form.Annual_Rainfall} mm</span>
             </div>
             <input
                type="range"
                min="10"
                max="4000"
                step="1"
                value={form.Annual_Rainfall}
                onChange={(e) => setForm({ ...form, Annual_Rainfall: parseFloat(e.target.value) })}
                className="w-full accent-ag-primary"
             />
          </div>
          <div>
             <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-ag-text-muted uppercase tracking-wide">
                  Fertilizer
                </label>
                <span className="text-sm font-bold text-ag-primary">{form.Fertilizer} kg</span>
             </div>
             <input
                type="range"
                min="0"
                max="20000"
                step="1"
                value={form.Fertilizer}
                onChange={(e) => setForm({ ...form, Fertilizer: parseFloat(e.target.value) })}
                className="w-full accent-ag-primary"
             />
          </div>
          <div>
             <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-ag-text-muted uppercase tracking-wide">
                  Pesticide
                </label>
                <span className="text-sm font-bold text-ag-primary">{form.Pesticide} kg</span>
             </div>
             <input
                type="range"
                min="0"
                max="5000"
                step="1"
                value={form.Pesticide}
                onChange={(e) => setForm({ ...form, Pesticide: parseFloat(e.target.value) })}
                className="w-full accent-ag-primary"
             />
          </div>
        </div>

        <button type="submit" disabled={loading} className="ag-btn-primary mt-6 flex items-center gap-2">
          {loading ? <Loader2 className="w-5 h-5 ag-spin" /> : <BarChart3 className="w-5 h-5" />}
          {loading ? "Forecasting…" : "Forecast Yield"}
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
        <div className="space-y-4 ag-animate-in">
          {/* Big Stat */}
          <div className="ag-stat p-8 text-center">
            <p className="text-sm font-semibold text-white/60 uppercase tracking-wider mb-2">
              Estimated Production
            </p>
            <p className="text-5xl md:text-6xl font-extrabold text-white">
              {result.estimated_production_metric_tons.toLocaleString()}
            </p>
            <p className="text-lg text-white/70 mt-1">Metric Tons</p>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="ag-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-ag-primary-light flex items-center justify-center">
                <Leaf className="w-5 h-5 text-ag-primary" />
              </div>
              <div>
                <p className="text-xs text-ag-text-muted">Crop</p>
                <p className="text-lg font-bold text-ag-text">{result.crop}</p>
              </div>
            </div>
            <div className="ag-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-ag-info-light flex items-center justify-center">
                <MapPin className="w-5 h-5 text-ag-info" />
              </div>
              <div>
                <p className="text-xs text-ag-text-muted">State</p>
                <p className="text-lg font-bold text-ag-text">{result.state}</p>
              </div>
            </div>
            <div className="ag-card p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-ag-accent-light flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-ag-accent" />
              </div>
              <div>
                <p className="text-xs text-ag-text-muted">Area</p>
                <p className="text-lg font-bold text-ag-text">{result.area_ha} ha</p>
              </div>
            </div>
          </div>

          {/* Message */}
          <div className="ag-alert-info p-4">
            <p className="text-sm text-ag-info">{result.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
