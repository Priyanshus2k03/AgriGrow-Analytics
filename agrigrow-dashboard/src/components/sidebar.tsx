"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./theme-provider";
import {
  Leaf,
  HeartPulse,
  Wheat,
  TrendingUp,
  Microscope,
  MessageSquare,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    href: "/",
    icon: Leaf,
    description: "Overview",
  },
  {
    label: "Crop Health",
    href: "/crop-health",
    icon: HeartPulse,
    description: "Monitor status",
  },
  {
    label: "Crop Recommender",
    href: "/crop-recommend",
    icon: Wheat,
    description: "AI suggestions",
  },
  {
    label: "Yield Forecaster",
    href: "/yield-forecast",
    icon: TrendingUp,
    description: "Production est.",
  },
  {
    label: "Disease Vision AI",
    href: "/disease-detect",
    icon: Microscope,
    description: "Image diagnosis",
  },
  {
    label: "AI Assistant",
    href: "/chatbot",
    icon: MessageSquare,
    description: "Ask AgriGrow",
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`ag-sidebar fixed top-0 left-0 h-screen flex flex-col z-50 transition-all duration-300 ${
        collapsed ? "w-[72px]" : "w-[260px]"
      }`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-ag-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--ag-gradient-start)] to-[var(--ag-gradient-end)] flex items-center justify-center flex-shrink-0">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="ag-slide-in">
            <h1 className="text-lg font-bold text-ag-text tracking-tight">
              AgriGrow
            </h1>
            <p className="text-[10px] text-ag-text-muted -mt-0.5 font-medium uppercase tracking-wider">
              Intelligence Platform
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                isActive
                  ? "bg-ag-primary text-white shadow-md"
                  : "text-ag-text-muted hover:bg-ag-primary-light hover:text-ag-primary"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon
                className={`w-5 h-5 flex-shrink-0 ${
                  isActive
                    ? "text-white"
                    : "text-ag-text-muted group-hover:text-ag-primary"
                }`}
              />
              {!collapsed && (
                <div className="min-w-0">
                  <span className="text-sm font-semibold block leading-tight">
                    {item.label}
                  </span>
                  <span
                    className={`text-[10px] block leading-tight ${
                      isActive ? "text-white/70" : "text-ag-text-muted"
                    }`}
                  >
                    {item.description}
                  </span>
                </div>
              )}
              {isActive && (
                <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-l-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="px-3 py-4 border-t border-ag-border space-y-2">
        <button
          onClick={toggle}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-ag-text-muted hover:bg-ag-primary-light hover:text-ag-primary transition-all duration-200"
          title={theme === "dark" ? "Light mode" : "Dark mode"}
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 flex-shrink-0" />
          ) : (
            <Moon className="w-5 h-5 flex-shrink-0" />
          )}
          {!collapsed && (
            <span className="text-sm font-medium">
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </span>
          )}
        </button>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-ag-text-muted hover:bg-ag-primary-light hover:text-ag-primary transition-all duration-200"
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5 flex-shrink-0" />
          ) : (
            <ChevronLeft className="w-5 h-5 flex-shrink-0" />
          )}
          {!collapsed && (
            <span className="text-sm font-medium">Collapse</span>
          )}
        </button>
      </div>
    </aside>
  );
}
