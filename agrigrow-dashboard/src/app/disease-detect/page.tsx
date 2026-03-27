"use client";

import { useState, useRef, useCallback } from "react";
import { detectDisease, type DiseaseResult } from "@/lib/api";
import {
  Microscope,
  Loader2,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  X,
  CheckCircle2,
} from "lucide-react";

export default function DiseaseDetectPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiseaseResult | null>(null);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith("image/")) {
      setError("Please upload a JPG or PNG image file.");
      return;
    }
    setFile(f);
    setError("");
    setResult(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    },
    [handleFile]
  );

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await detectDisease(file);
      setResult(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Detection failed");
    } finally {
      setLoading(false);
    }
  };

  const confidenceNum = result ? parseFloat(result.confidence) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 ag-animate-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center">
          <Microscope className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-ag-text">Disease Vision AI</h1>
          <p className="text-sm text-ag-text-muted">
            Upload a leaf image for CNN-powered disease detection
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload Zone */}
        <div className="ag-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-ag-text-muted uppercase tracking-wider">
            Upload Image
          </h3>

          {!preview ? (
            <div
              className={`ag-dropzone p-10 text-center ${dragActive ? "active" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="w-10 h-10 mx-auto text-ag-text-muted mb-3" />
              <p className="text-sm font-semibold text-ag-text">
                Drag & drop your image here
              </p>
              <p className="text-xs text-ag-text-muted mt-1">
                or click to browse — JPG, PNG supported
              </p>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) handleFile(e.target.files[0]);
                }}
              />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-ag-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Leaf preview"
                className="w-full h-64 object-cover"
              />
              <button
                onClick={clearFile}
                className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full hover:bg-black/80 transition-colors"
              >
                <X className="w-4 h-4 text-white" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-white/80" />
                  <span className="text-xs text-white/80 truncate">
                    {file?.name}
                  </span>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!file || loading}
            className="ag-btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 ag-spin" />
            ) : (
              <Microscope className="w-5 h-5" />
            )}
            {loading ? "Analyzing…" : "Detect Disease"}
          </button>
        </div>

        {/* Result */}
        <div className="ag-card p-6 flex flex-col">
          <h3 className="text-sm font-bold text-ag-text-muted uppercase tracking-wider mb-4">
            Diagnosis Result
          </h3>

          {!result && !error && (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Microscope className="w-16 h-16 mx-auto text-ag-border mb-3" />
                <p className="text-sm text-ag-text-muted">
                  Upload an image and click Detect to begin analysis
                </p>
              </div>
            </div>
          )}

          {error && (
            <div className="ag-alert-danger p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-ag-danger flex-shrink-0 mt-0.5" />
              <p className="text-sm text-ag-danger">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-5 ag-animate-in flex-1">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-ag-success" />
                <span className="text-sm font-semibold text-ag-success">Analysis Complete</span>
              </div>

              <div>
                <p className="text-xs text-ag-text-muted uppercase tracking-wider mb-1">
                  Diagnosis
                </p>
                <p className="text-xl font-bold text-ag-text">{result.diagnosis}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-ag-text-muted uppercase tracking-wider">
                    Confidence
                  </p>
                  <span className="text-lg font-bold text-ag-primary">
                    {result.confidence}
                  </span>
                </div>
                <div className="h-3 bg-ag-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ${
                      confidenceNum > 80
                        ? "bg-gradient-to-r from-green-400 to-emerald-500"
                        : confidenceNum > 50
                        ? "bg-gradient-to-r from-amber-400 to-orange-500"
                        : "bg-gradient-to-r from-red-400 to-rose-500"
                    }`}
                    style={{ width: `${confidenceNum}%` }}
                  />
                </div>
              </div>

              <div className="ag-alert-info p-4">
                <p className="text-sm text-ag-info">{result.message}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
