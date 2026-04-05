"use client";

import { useState, useRef } from "react";
import { detectDisease, DiseaseResult } from "@/lib/api";
import { Loader2, UploadCloud, Camera, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import Image from "next/image";

export default function DiseaseDetection() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiseaseResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setResult(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith("image/")) {
      setFile(dropped);
      setPreview(URL.createObjectURL(dropped));
      setResult(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    const res = await detectDisease(file);
    setResult(res);
    setLoading(false);
  };

  const confPercent = result?.confidence ? parseFloat(result.confidence) : 0;
  let confColor = "bg-green-500/20 text-green-400 border-green-500/30";
  if (confPercent < 60) confColor = "bg-red-500/20 text-red-400 border-red-500/30";
  else if (confPercent < 80) confColor = "bg-amber-500/20 text-amber-400 border-amber-500/30";

  // Extract crop type (first word before " — ") if format is typical
  const diagnosisParts = result?.diagnosis?.split(' — ') || [];
  const cropTypeTag = diagnosisParts.length > 1 ? diagnosisParts[0] : "";

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Disease Vision AI</h1>
        <p className="text-green-200/70">Upload a clear photo of a crop leaf for instant AI diagnosis</p>
      </div>

      <div className="ag-card p-4 flex items-center justify-center gap-3 bg-blue-900/10 border-blue-900/30">
        <Info className="w-5 h-5 text-blue-400" />
        <p className="text-sm text-blue-200/80">
          <strong>Supports 14 crop types:</strong> Tomato, Potato, Apple, Grape, Corn, Strawberry, Pepper, Cherry, Peach, Orange, Squash, Soybean, Blueberry, Raspberry
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div 
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="border-2 border-dashed border-green-900/50 hover:border-green-500/50 hover:bg-green-900/10 transition-colors rounded-2xl h-[300px] flex flex-col items-center justify-center cursor-pointer relative overflow-hidden group"
          >
            {preview ? (
              <img src={preview} alt="Upload preview" className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity" />
            ) : (
              <div className="text-center space-y-4 p-6">
                <div className="bg-black/40 p-4 rounded-full inline-block mb-2">
                  <Camera className="w-10 h-10 text-green-500/70" />
                </div>
                <p className="text-white font-medium">Drop leaf image here or click to upload</p>
                <p className="text-xs text-green-200/50">Supports JPG, PNG, WEBP</p>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept="image/*" 
              className="hidden" 
            />
          </div>

          <button 
            onClick={handleSubmit} 
            disabled={!file || loading} 
            className="ag-button w-full flex justify-center items-center gap-2"
          >
            {loading ? <><Loader2 className="animate-spin w-5 h-5" /> Analysing image...</> : <><UploadCloud className="w-5 h-5" /> Analyse Disease</>}
          </button>
        </div>

        <div className="flex flex-col h-[300px]">
          {result?.error ? (
             <div className="ag-card border-red-500/50 bg-red-900/20 p-6 flex flex-col gap-2 h-full justify-center">
             <span className="text-red-400 font-bold flex items-center gap-2"><AlertTriangle/> Error</span>
             <p className="text-red-200">{result.error}</p>
           </div>
          ) : result?.diagnosis ? (
            <div className="ag-card-result p-6 flex flex-col items-center justify-center text-center h-full relative overflow-hidden space-y-4">
              <CheckCircle2 className="w-12 h-12 text-green-400 mb-2" />
              
              {cropTypeTag && (
                <span className="text-xs font-bold uppercase tracking-widest text-white/50 bg-black/40 px-3 py-1 rounded-full">
                  Crop: {cropTypeTag}
                </span>
              )}

              <h2 className="text-2xl font-bold text-white capitalize leading-tight">
                {result.diagnosis}
              </h2>
              
              <span className={`px-4 py-1.5 rounded-full border text-sm font-semibold ${confColor}`}>
                {result.confidence} Confidence
              </span>

              {confPercent < 50 && (
                <div className="mt-4 text-xs text-amber-400 bg-amber-900/20 p-2 rounded-lg border border-amber-500/20 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <p>Low confidence — ensure leaf is clearly visible and well-lit</p>
                </div>
              )}
              {confPercent >= 50 && (
                <p className="text-xs text-green-200/50 mt-4">For best results use clear, well-lit photos of single leaves</p>
              )}
            </div>
          ) : (
             <div className="ag-card p-6 h-full flex flex-col items-center justify-center text-center text-green-200/50 border-dashed">
             <p>Upload an image and run analysis to see AI diagnosis results here.</p>
           </div>
          )}
        </div>
      </div>
    </div>
  );
}
