import Link from "next/link";
import { Brain, Layers, ShieldCheck, Target, Wheat, Activity, BarChart2, Search, MessageCircle } from "lucide-react";

export default function Dashboard() {
  const stats = [
    { label: "Models Active", value: "5", icon: <Brain className="w-6 h-6 text-green-400" /> },
    { label: "Crops Supported", value: "22", icon: <Layers className="w-6 h-6 text-green-400" /> },
    { label: "Diseases Detectable", value: "38", icon: <ShieldCheck className="w-6 h-6 text-green-400" /> },
    { label: "Prediction Accuracy", value: "99%", icon: <Target className="w-6 h-6 text-green-400" /> },
  ];

  const tools = [
    {
      title: "Crop Recommender",
      description: "AI-powered suggestions based on soil and climate.",
      href: "/crop-recommend",
      icon: <Wheat className="w-8 h-8 text-green-400" />
    },
    {
      title: "Crop Health",
      description: "Stress detection via satellite and sensor data.",
      href: "/crop-health",
      icon: <Activity className="w-8 h-8 text-green-400" />
    },
    {
      title: "Yield Forecast",
      description: "Estimate production scale across supported states.",
      href: "/yield-forecast",
      icon: <BarChart2 className="w-8 h-8 text-green-400" />
    },
    {
      title: "Disease Detection",
      description: "Instant diagnosis from a clear leaf photo.",
      href: "/disease-detect",
      icon: <Search className="w-8 h-8 text-green-400" />
    },
    {
      title: "AI Chatbot",
      description: "Specialized agricultural assistant powered by AI.",
      href: "/chatbot",
      icon: <MessageCircle className="w-8 h-8 text-green-400" />
    }
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in">
      {/* Hero Section */}
      <section className="text-center pt-8 pb-4">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-300">
          AgriGrow Analytics
        </h1>
        <p className="text-lg md:text-xl text-green-200/70 max-w-2xl mx-auto">
          AI-Powered Agricultural Intelligence Platform
        </p>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="ag-card p-6 flex flex-col items-center justify-center text-center group hover:shadow-[0_0_20px_rgba(34,197,94,0.15)] transition-shadow">
            <div className="bg-green-900/40 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(34,197,94,0.1)]">
              {stat.icon}
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{stat.value}</h3>
            <p className="text-sm font-medium text-green-200/70">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Features Grid */}
      <section>
        <h2 className="text-2xl font-bold text-white mb-6">Available Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool, idx) => (
            <div key={idx} className="ag-card p-6 flex flex-col items-start hover:border-green-500/50 transition-colors">
              <div className="bg-black/60 p-3 rounded-xl mb-4 border border-green-900/40">
                {tool.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{tool.title}</h3>
              <p className="text-sm text-green-200/70 mb-6 flex-1 text-left">{tool.description}</p>
              <Link href={tool.href} className="mt-auto inline-flex items-center text-sm font-semibold text-green-400 hover:text-green-300 transition-colors w-full group">
                <span className="bg-green-900/30 group-hover:bg-green-600 px-4 py-2 rounded-lg w-full text-center transition-colors border border-green-700/50 group-hover:border-transparent group-hover:text-white">
                  Open Tool &rarr;
                </span>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
