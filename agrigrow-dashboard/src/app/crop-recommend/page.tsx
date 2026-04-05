"use client";

import { useState } from "react";
import { SliderInput } from "@/components/form-controls";
import { recommendCrop, RecommendResult } from "@/lib/api";
import { Loader2, Crown, Wheat } from "lucide-react";

export default function CropRecommend() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RecommendResult | null>(null);

  const [form, setForm] = useState({
    N: 50,
    P: 50,
    K: 50,
    Temperature: 25.0,
    Humidity: 65,
    Soil_pH: 6.5,
    Rainfall: 100,
  });

  const handleChange = (field: string, val: number) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);
    const res = await recommendCrop(form);
    setResult(res);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto animate-fade-in space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Smart Crop Recommender</h1>
        <p className="text-green-200/70">Enter your soil and climate conditions to get AI-powered crop recommendations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column - Inputs */}
        <div className="ag-card p-6 space-y-4">
          <SliderInput label="Nitrogen (N)" field="N" value={form.N} unit="kg/ha" min={0} max={140} step={1} onChange={(v) => handleChange("N", v)} />
          <SliderInput label="Phosphorus (P)" field="P" value={form.P} unit="kg/ha" min={5} max={145} step={1} onChange={(v) => handleChange("P", v)} />
          <SliderInput label="Potassium (K)" field="K" value={form.K} unit="kg/ha" min={5} max={205} step={1} onChange={(v) => handleChange("K", v)} />
          <SliderInput label="Temperature" field="Temperature" value={form.Temperature} unit="°C" min={8} max={44} step={0.1} onChange={(v) => handleChange("Temperature", v)} />
          <SliderInput label="Humidity" field="Humidity" value={form.Humidity} unit="%" min={14} max={100} step={1} onChange={(v) => handleChange("Humidity", v)} />
          <SliderInput label="Soil pH" field="Soil_pH" value={form.Soil_pH} unit="pH" min={3.5} max={10} step={0.1} onChange={(v) => handleChange("Soil_pH", v)} />
          <SliderInput label="Rainfall" field="Rainfall" value={form.Rainfall} unit="mm" min={20} max={300} step={1} onChange={(v) => handleChange("Rainfall", v)} />
          
          <button onClick={handleSubmit} disabled={loading} className="ag-button w-full flex justify-center items-center gap-2 mt-4">
            {loading ? <><Loader2 className="animate-spin w-5 h-5" /> Analysing soil conditions...</> : 'Get Recommendations'}
          </button>
        </div>

        {/* Right Column - Results */}
        <div className="flex flex-col gap-4">
          {result?.error ? (
            <div className="ag-card border-red-500/50 bg-red-900/20 p-6 flex items-center gap-3">
              <span className="text-red-400 font-bold">Error:</span>
              <p className="text-red-200">{result.error}</p>
            </div>
          ) : result?.recommendations ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white mb-4">Top AI Recommendations</h2>
              {result.recommendations.map((rec, idx) => {
                const confPercent = parseFloat(rec.confidence);
                return (
                  <div key={idx} className="ag-card-result p-5 flex flex-col gap-3 relative overflow-hidden">
                    {idx === 0 && (
                      <div className="absolute top-4 right-4 bg-yellow-500/20 text-yellow-500 p-1.5 rounded-full border border-yellow-500/50 shadow-[0_0_10px_rgba(234,179,8,0.3)]">
                        <Crown className="w-5 h-5" />
                      </div>
                    )}
                    <div className="flex justify-between items-end">
                      <div>
                        <span className="text-xs uppercase tracking-wider text-green-400 font-bold block mb-1">Rank #{idx + 1}</span>
                        <h3 className="text-2xl font-bold text-white capitalize">{rec.crop}</h3>
                      </div>
                      <span className="text-sm font-mono text-green-200 bg-green-900/50 px-2 py-1 rounded-md border border-green-500/30">
                        {rec.confidence} Match
                      </span>
                    </div>
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden mt-1">
                      <div className="h-full bg-green-500" style={{ width: `${confPercent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ag-card p-6 h-full flex flex-col items-center justify-center text-center text-green-200/50 border-dashed">
              <div className="bg-black/40 p-4 rounded-full mb-3 mb-4">
                <Wheat className="w-8 h-8 opacity-50 text-green-500" />
              </div>
              <p>Adjust the parameters and click Submit to see AI recommendations tailored to your field.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
