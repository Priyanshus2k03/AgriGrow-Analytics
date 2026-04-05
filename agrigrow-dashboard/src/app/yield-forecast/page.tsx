"use client";

import { useState } from "react";
import { SliderInput, SelectInput } from "@/components/form-controls";
import { predictYield, YieldResult } from "@/lib/api";
import { Loader2, TrendingUp, BarChart2 } from "lucide-react";

export default function YieldForecast() {
  const CROPS = ["Arecanut", "Arhar/Tur", "Bajra", "Banana", "Barley", "Black pepper", "Cardamom", "Cashewnut", "Castor seed", "Coconut ", "Coriander", "Cotton(lint)", "Cowpea(Lobia)", "Dry chillies", "Garlic", "Ginger", "Gram", "Groundnut", "Guar seed", "Horse-gram", "Jowar", "Jute", "Khesari", "Linseed", "Maize", "Masoor", "Mesta", "Moong(Green Gram)", "Moth", "Niger seed", "Oilseeds total", "Onion", "Other  Rabi pulses", "Other Cereals", "Other Kharif pulses", "Other Summer Pulses", "Peas & beans (Pulses)", "Potato", "Ragi", "Rapeseed &Mustard", "Rice", "Safflower", "Sannhamp", "Sesamum", "Small millets", "Soyabean", "Sugarcane", "Sunflower", "Sweet potato", "Tapioca", "Tobacco", "Turmeric", "Urad", "Wheat", "other oilseeds"];
  const SEASONS = ["Kharif", "Rabi", "Whole Year", "Summer", "Winter", "Autumn"];
  const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<YieldResult | null>(null);

  const [form, setForm] = useState({
    Crop: "Rice",
    Season: "Kharif",
    State: "Maharashtra",
    Area: 500000,
    Annual_Rainfall: 1000,
    Fertilizer: 500000,
    Pesticide: 10000
  });

  const handleChange = (field: string, val: any) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    const res = await predictYield(form);
    setResult(res);
    setLoading(false);
  };

  const currentYield = result?.yield_per_hectare || 0;
  // Progress bar logic. Cap at 10 t/ha roughly
  const fillPercent = Math.min(100, Math.max(0, (currentYield / 10) * 100));
  const barColor = currentYield > 3 ? "bg-green-500" : currentYield >= 1 ? "bg-amber-500" : "bg-red-500";

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Yield Forecast Analytics</h1>
        <p className="text-green-200/70">Historical state-level prediction — enter realistic agricultural scale values</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="ag-card p-6 space-y-4">
          <SelectInput label="Crop" field="Crop" value={form.Crop} options={CROPS} onChange={(v) => handleChange("Crop", v)} />
          <SelectInput label="Season" field="Season" value={form.Season} options={SEASONS} onChange={(v) => handleChange("Season", v)} />
          <SelectInput label="State" field="State" value={form.State} options={STATES} onChange={(v) => handleChange("State", v)} />
          
          <SliderInput label="Area" field="Area" unit="ha" value={form.Area} min={100} max={6000000} step={1000} onChange={(v) => handleChange("Area", v)} hint="State-level area. Typical range: 100,000 – 5,000,000 ha" />
          <SliderInput label="Annual Rainfall" field="Annual_Rainfall" unit="mm" value={form.Annual_Rainfall} min={50} max={3500} step={10} onChange={(v) => handleChange("Annual_Rainfall", v)} />
          <SliderInput label="Fertilizer" field="Fertilizer" unit="kg" value={form.Fertilizer} min={0} max={3000000} step={1000} onChange={(v) => handleChange("Fertilizer", v)} />
          <SliderInput label="Pesticide" field="Pesticide" unit="kg" value={form.Pesticide} min={0} max={100000} step={100} onChange={(v) => handleChange("Pesticide", v)} />

          <button onClick={handleSubmit} disabled={loading} className="ag-button w-full flex justify-center items-center gap-2 mt-4">
            {loading ? <><Loader2 className="animate-spin w-5 h-5" /> Processing data...</> : 'Forecast Yield'}
          </button>
        </div>

        <div className="flex flex-col gap-4">
          {result?.error ? (
            <div className="ag-card border-red-500/50 bg-red-900/20 p-6 flex items-center gap-3">
              <span className="text-red-400 font-bold">Error:</span>
              <p className="text-red-200">{result.error}</p>
            </div>
          ) : result?.yield_per_hectare !== undefined ? (
            <div className="ag-card-result p-8 text-center flex flex-col items-center justify-center space-y-6">
              <div className="bg-green-900/40 p-5 rounded-full mb-2">
                <TrendingUp className="w-12 h-12 text-green-400" />
              </div>
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-widest text-green-300/80 mb-2">Predicted Yield</h3>
                <h2 className="text-5xl font-extrabold text-white">
                  {result.yield_per_hectare.toFixed(2)} <span className="text-2xl text-green-200/50 font-normal">tonnes/ha</span>
                </h2>
              </div>
              
              <div className="w-full bg-black/40 p-4 rounded-xl space-y-3">
                <div className="flex justify-between text-sm text-green-200/70">
                  <span>0</span>
                  <span>Typical Range</span>
                  <span>10+</span>
                </div>
                {/* Horizontal Gauge */}
                <div className="w-full h-4 bg-black/60 rounded-full overflow-hidden border border-green-900/50 relative">
                  <div className={`h-full ${barColor} transition-all duration-1000 ease-out`} style={{ width: `${fillPercent}%`} } />
                  {/* Ticks */}
                  <div className="absolute top-0 left-[10%] h-full w-[1px] bg-white/10" />
                  <div className="absolute top-0 left-[30%] h-full w-[1px] bg-white/10" />
                </div>
              </div>

              {result.total_estimated_production && (
                <div className="mt-4 pt-4 border-t border-green-500/20 w-full text-center">
                  <p className="text-sm text-green-200/60 mb-1">Estimated Total Production</p>
                  <p className="text-xl font-mono text-green-300">
                    {Math.round(result.total_estimated_production).toLocaleString()} <span className="text-sm">tonnes</span>
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="ag-card p-6 h-full flex flex-col items-center justify-center text-center text-green-200/50 border-dashed">
              <div className="bg-black/40 p-4 rounded-full mb-3 mb-4">
                <BarChart2 className="w-8 h-8 opacity-50 text-green-500" />
              </div>
              <p>Select the region, season, and inputs on the left to generate an AI yield forecast.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
