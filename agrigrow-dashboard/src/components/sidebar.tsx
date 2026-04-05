"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Home, 
  Leaf, 
  Activity, 
  BarChart2, 
  Search, 
  MessageCircle 
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const NAV_LINKS = [
    { label: "Dashboard", href: "/", icon: <Home className="w-5 h-5" /> },
    { label: "Crop Recommender", href: "/crop-recommend", icon: <Leaf className="w-5 h-5" /> },
    { label: "Crop Health", href: "/crop-health", icon: <Activity className="w-5 h-5" /> },
    { label: "Yield Forecast", href: "/yield-forecast", icon: <BarChart2 className="w-5 h-5" /> },
    { label: "Disease Detection", href: "/disease-detect", icon: <Search className="w-5 h-5" /> },
    { label: "AI Chatbot", href: "/chatbot", icon: <MessageCircle className="w-5 h-5" /> },
  ];

  return (
    <aside className="fixed top-0 left-0 h-screen w-[260px] flex flex-col z-50 bg-black/40 backdrop-blur-md border-r border-[#14532d66] transition-all duration-300">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-8 border-b border-[#14532d66]">
        <span className="text-3xl">🌾</span>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">AgriGrow</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2">
        {NAV_LINKS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? "bg-green-600/20 border-l-2 border-green-500 text-green-400"
                  : "text-green-200/60 hover:text-green-300 hover:bg-white/5 border-l-2 border-transparent"
              }`}
            >
              <div className={isActive ? "text-green-400" : "text-green-200/60 group-hover:text-green-300"}>
                {item.icon}
              </div>
              <span className="text-sm font-semibold">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
