"use client";

import {
  HeartPulse,
  Wheat,
  TrendingUp,
  Microscope,
  MessageSquare,
  ArrowRight,
  Leaf,
  Activity,
} from "lucide-react";
import Link from "next/link";

const FEATURES = [
  {
    title: "Crop Health Monitor",
    description: "Real-time crop health analysis using 23+ sensor inputs and ML prediction.",
    icon: HeartPulse,
    href: "/crop-health",
    color: "from-emerald-500 to-green-600",
  },
  {
    title: "Smart Crop Recommender",
    description: "AI-powered crop suggestions based on soil NPK, weather, and regional data.",
    icon: Wheat,
    href: "/crop-recommend",
    color: "from-amber-500 to-orange-600",
  },
  {
    title: "Yield Forecaster",
    description: "XGBoost-powered production estimation using historical agricultural data.",
    icon: TrendingUp,
    href: "/yield-forecast",
    color: "from-blue-500 to-indigo-600",
  },
  {
    title: "Disease Vision AI",
    description: "CNN-based plant disease detection from leaf images with confidence scoring.",
    icon: Microscope,
    href: "/disease-detect",
    color: "from-purple-500 to-violet-600",
  },
  {
    title: "AI Assistant",
    description: "Chat with our agriculture expert AI powered by Google Gemini.",
    icon: MessageSquare,
    href: "/chatbot",
    color: "from-teal-500 to-cyan-600",
  },
];

export default function DashboardPage() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 ag-animate-in">
      {/* Hero */}
      <div className="ag-stat p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/3 -translate-x-1/3" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/15 rounded-xl backdrop-blur-sm">
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full backdrop-blur-sm">
              <Activity className="w-3 h-3 text-green-300" />
              <span className="text-xs font-medium text-green-100">System Online</span>
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome to AgriGrow Intelligence
          </h1>
          <p className="text-lg text-white/70 max-w-2xl">
            Your AI-powered agricultural command center. Monitor crop health,
            detect diseases, forecast yields, and get expert recommendations — all
            from one platform.
          </p>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {FEATURES.map((f, i) => (
          <Link
            key={f.href}
            href={f.href}
            className="ag-card p-6 group block"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
            >
              <f.icon className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-ag-text mb-1">
              {f.title}
            </h3>
            <p className="text-sm text-ag-text-muted mb-4 leading-relaxed">
              {f.description}
            </p>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-ag-primary group-hover:gap-3 transition-all duration-300">
              Open Tool
              <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "ML Models", value: "5", sub: "Active" },
          { label: "Endpoints", value: "6", sub: "Live" },
          { label: "Crop Types", value: "22+", sub: "Supported" },
          { label: "Disease Classes", value: "38+", sub: "Detectable" },
        ].map((s) => (
          <div key={s.label} className="ag-card p-5 text-center">
            <p className="text-2xl font-bold text-ag-primary">{s.value}</p>
            <p className="text-sm font-semibold text-ag-text mt-1">{s.label}</p>
            <p className="text-xs text-ag-text-muted">{s.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
