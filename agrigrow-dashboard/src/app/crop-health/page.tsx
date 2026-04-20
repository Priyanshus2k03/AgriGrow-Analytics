"use client";

import { useState } from "react";
import { SliderInput, SelectInput } from "@/components/form-controls";
import { predictHealth, HealthResult } from "@/lib/api";
import { Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

const STAGE_LABELS: Record<number, string> = {
  1: "Seedling", 2: "Vegetative", 3: "Tillering", 4: "Flowering", 5: "Grain Fill", 6: "Maturity", 7: "Harvest"
};

export default function CropHealth() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HealthResult | null>(null);

  const [form, setForm] = useState({
    NDVI: 0.5, SAVI: 0.45, EVI: 0.4, Chlorophyll_Content: 40, Leaf_Area_Index: 3.0, Canopy_Coverage: 65,
    Temperature: 28, Humidity: 65, Rainfall: 120, Wind_Speed: 12,
    Soil_Moisture: 50, Soil_pH: 6.5, Organic_Matter: 2.5,
    Pest_Damage: 10, Weed_Coverage: 10, Crop_Growth_Stage: 4, Crop_Type: "Rice"
  });

  const handleChange = (field: string, val: any) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await predictHealth(form);
      setResult(res);
    } catch (error: any) {
      console.error("Crop Health request failed:", error);
      setResult({ error: error?.message || "Failed to fetch crop health data." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Crop Health Monitor</h1>
          <p className="text-green-200/70">Satellite-derived and sensor parameters for early stress detection</p>
        </div>
        <button onClick={handleSubmit} disabled={loading} className="ag-button shrink-0 flex items-center gap-2">
          {loading ? <><Loader2 className="animate-spin w-5 h-5" /> Analyzing...</> : 'Analyze Health Status'}
        </button>
      </div>

      {result && (
        <div className="animate-fade-in mb-8">
          {result.error ? (
            <div className="ag-card border-red-500/50 bg-red-900/20 p-6 flex flex-col gap-2">
              <span className="text-red-400 font-bold text-xl flex items-center gap-2"><AlertTriangle/> Error</span>
              <p className="text-red-200">{result.error}</p>
            </div>
          ) : result.health_status === 'Healthy' ? (
            <div className="ag-card border-green-500 bg-green-900/30 p-8 flex flex-col items-center justify-center text-center gap-4 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
              <CheckCircle2 className="w-16 h-16 text-green-400" />
              <h2 className="text-4xl font-extrabold text-green-400 tracking-tight">HEALTHY</h2>
              <p className="text-green-100 text-lg">Your crop parameters look optimal. Keep up the good work!</p>
               {result.confidence && (
                <span className="mt-2 bg-green-900/60 px-4 py-2 rounded-full text-green-200 font-mono text-sm border border-green-500/30">
                  Confidence: {result.confidence.toFixed(1)}%
                </span>
               )}
            </div>
          ) : (
             <div className="ag-card border-amber-500 bg-amber-900/30 p-8 flex flex-col items-center justify-center text-center gap-4 shadow-[0_0_30px_rgba(245,158,11,0.15)]">
              <AlertTriangle className="w-16 h-16 text-amber-500" />
              <h2 className="text-4xl font-extrabold text-amber-500 tracking-tight">STRESSED — ACTION REQUIRED</h2>
              <p className="text-amber-100 text-lg">{result.key_concern || "Low NDVI detected. Consider irrigation and nutrient assessment."}</p>
              {result.confidence && (
                <span className="mt-2 bg-amber-900/60 px-4 py-2 rounded-full text-amber-200 font-mono text-sm border border-amber-500/30">
                  Confidence: {result.confidence.toFixed(1)}%
                </span>
               )}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section A */}
        <section className="space-y-4">
          <h3 className="text-xl font-bold border-b border-green-900/50 pb-2 text-green-400">Remote Sensing Indices</h3>
          <SliderInput label="NDVI" hint="Healthy >0.5, Stressed <0.2" field="NDVI" value={form.NDVI} min={-1} max={1} step={0.01} onChange={(v) => handleChange("NDVI", v)} />
          <SliderInput label="SAVI" field="SAVI" value={form.SAVI} min={-1} max={1} step={0.01} onChange={(v) => handleChange("SAVI", v)} />
          <SliderInput label="EVI" field="EVI" value={form.EVI} min={-1} max={1} step={0.01} onChange={(v) => handleChange("EVI", v)} />
          <SliderInput label="Chlorophyll Content" field="Chlorophyll_Content" value={form.Chlorophyll_Content} unit="mg/m²" min={0} max={80} step={0.5} onChange={(v) => handleChange("Chlorophyll_Content", v)} />
          <SliderInput label="Leaf Area Index" field="Leaf_Area_Index" value={form.Leaf_Area_Index} min={0} max={8} step={0.1} onChange={(v) => handleChange("Leaf_Area_Index", v)} />
          <SliderInput label="Canopy Coverage" field="Canopy_Coverage" value={form.Canopy_Coverage} unit="%" min={0} max={100} step={1} onChange={(v) => handleChange("Canopy_Coverage", v)} />
        </section>

        {/* Section B & D combined to balance the grid, or just sections sequentially */}
        <div className="space-y-6">
          <section className="space-y-4">
            <h3 className="text-xl font-bold border-b border-blue-900/50 pb-2 text-blue-400">Weather Conditions</h3>
            <SliderInput label="Temperature" field="Temperature" value={form.Temperature} unit="°C" min={10} max={45} step={0.1} onChange={(v) => handleChange("Temperature", v)} />
            <SliderInput label="Humidity" field="Humidity" value={form.Humidity} unit="%" min={20} max={100} step={1} onChange={(v) => handleChange("Humidity", v)} />
            <SliderInput label="Rainfall" field="Rainfall" value={form.Rainfall} unit="mm" min={0} max={350} step={1} onChange={(v) => handleChange("Rainfall", v)} />
            <SliderInput label="Wind Speed" field="Wind_Speed" value={form.Wind_Speed} unit="km/h" min={0} max={40} step={0.5} onChange={(v) => handleChange("Wind_Speed", v)} />
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold border-b border-amber-900/50 pb-2 text-amber-600">Soil Parameters</h3>
            <SliderInput label="Soil Moisture" field="Soil_Moisture" value={form.Soil_Moisture} unit="%" min={0} max={100} step={1} onChange={(v) => handleChange("Soil_Moisture", v)} />
            <SliderInput label="Soil pH" field="Soil_pH" value={form.Soil_pH} min={4} max={9} step={0.1} onChange={(v) => handleChange("Soil_pH", v)} />
            <SliderInput label="Organic Matter" field="Organic_Matter" value={form.Organic_Matter} unit="%" min={0.1} max={6} step={0.1} onChange={(v) => handleChange("Organic_Matter", v)} />
          </section>
          
          <section className="space-y-4">
            <h3 className="text-xl font-bold border-b border-orange-900/50 pb-2 text-orange-500">Field Observations</h3>
            <SliderInput label="Pest Damage" field="Pest_Damage" value={form.Pest_Damage} unit="%" min={0} max={100} step={1} onChange={(v) => handleChange("Pest_Damage", v)} />
            <SliderInput label="Weed Coverage" field="Weed_Coverage" value={form.Weed_Coverage} unit="%" min={0} max={80} step={1} onChange={(v) => handleChange("Weed_Coverage", v)} />
            
            <SliderInput 
              label="Crop Growth Stage" 
              field="Crop_Growth_Stage" 
              value={form.Crop_Growth_Stage} 
              min={1} max={7} step={1} 
              hint={`Current Stage: ${STAGE_LABELS[form.Crop_Growth_Stage as keyof typeof STAGE_LABELS]}`}
              onChange={(v) => handleChange("Crop_Growth_Stage", v)} 
            />
            <SelectInput 
              label="Crop Type" field="Crop_Type" 
              value={form.Crop_Type} options={["Rice", "Wheat", "Cotton", "Maize", "Sugarcane"]} 
              onChange={(v) => handleChange("Crop_Type", v)} 
            />
          </section>
        </div>
      </div>
    </div>
  );
}
