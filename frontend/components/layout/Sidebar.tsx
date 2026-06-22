"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, MessageSquare, Network, FileSearch,
  ShieldCheck, BarChart3, Files, BookOpen, Zap, Activity,
  ChevronRight, TrendingUp,
} from "lucide-react";

const NAV = [
  { href: "/dashboard",         icon: LayoutDashboard, label: "Dashboard",          badge: null,    group: null },
  { href: "/copilot",           icon: MessageSquare,   label: "Expert Copilot",      badge: "AI",    group: null },
  { href: "/knowledge-graph",   icon: Network,         label: "Knowledge Graph",     badge: null,    group: null },
  { href: "/rca",               icon: FileSearch,      label: "Root Cause Analysis", badge: null,    group: null },
  { href: "/compliance",        icon: ShieldCheck,     label: "Compliance",          badge: "2",     group: null },
  { href: "/documents",         icon: Files,           label: "Documents",           badge: "5",     group: null },
  { href: "/lessons-learned",   icon: BookOpen,        label: "Lessons Learned",     badge: "New",   group: null },
  { href: "/analytics",         icon: BarChart3,       label: "Analytics",           badge: null,    group: "Impact" },
  { href: "/scale-estimator",   icon: TrendingUp,      label: "Scale Estimator",     badge: "ROI",   group: null },
];

const badgeColor = (b: string | null) => {
  if (!b) return "";
  if (b === "AI")  return "bg-violet-500/15 text-violet-400 border border-violet-500/20";
  if (b === "New") return "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20";
  if (b === "ROI") return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20";
  return "bg-blue-500/15 text-blue-400 border border-blue-500/20";
};

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-screen flex-shrink-0 overflow-hidden z-50"
      style={{
        background: "rgba(3,7,18,0.80)",
        backdropFilter: "blur(32px)",
        WebkitBackdropFilter: "blur(32px)",
        borderRight: "1px solid rgba(255,255,255,0.045)",
      }}
    >
      {/* ── Logo ─────────────────────────────────────────────────────────── */}
      <Link href="/">
        <div className="flex items-center h-[60px] px-4 flex-shrink-0 cursor-pointer"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.045)" }}>
          <div className="flex items-center gap-3 min-w-0">
            <motion.div whileHover={{ scale: 1.05 }} className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400
                flex items-center justify-center"
                style={{ boxShadow: "0 0 20px rgba(59,130,246,0.35)" }}>
                <Zap className="w-4 h-4 text-white" />
              </div>
              <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2.5, repeat: Infinity }}
                className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full"
                style={{ boxShadow: "0 0 6px rgba(52,211,153,0.8)" }} />
            </motion.div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                  <p className="font-display font-bold text-sm text-white leading-none">ForgeMind</p>
                  <p className="text-[10px] text-blue-400/70 font-medium mt-0.5 leading-none">Industrial AI</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </Link>

      {/* ── Status Pill ──────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }} className="mx-3 mt-3 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
              style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
              <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
              <span className="text-emerald-400/80 font-medium">All systems live</span>
              <div className="ml-auto flex items-end gap-0.5">
                {[3,5,4,6,3].map((h, i) => (
                  <motion.div key={i} animate={{ height: [h, h + 3, h] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.12 }}
                    className="w-0.5 bg-emerald-400/50 rounded-full" style={{ height: h }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Nav ──────────────────────────────────────────────────────────── */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {NAV.map((item, idx) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const showGroup = !collapsed && item.group && (idx === 0 || NAV[idx - 1].group !== item.group);
          return (
            <div key={item.href}>
              {showGroup && (
                <p className="text-[9px] font-bold text-[#2D4A6B] uppercase tracking-widest px-3 pt-3 pb-1">{item.group}</p>
              )}
              <Link href={item.href}>
                <motion.div whileHover={{ x: collapsed ? 0 : 3 }}
                  className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer
                    transition-all duration-200 group
                    ${active ? "text-white" : "text-[#4A6080] hover:text-[#94A3B8]"}`}
                  style={active ? {
                    background: "rgba(59,130,246,0.1)",
                    border: "1px solid rgba(59,130,246,0.15)",
                  } : { border: "1px solid transparent" }}
                >
                  {active && (
                    <motion.div layoutId="activeNavPill"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-blue-500" />
                  )}
                  <Icon size={16} className={`flex-shrink-0 transition-colors ${active ? "text-blue-400" : "text-[#4A6080] group-hover:text-[#64748B]"}`} />
                  <AnimatePresence>
                    {!collapsed && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="flex items-center justify-between flex-1 min-w-0">
                        <span className="text-sm font-medium truncate">{item.label}</span>
                        {item.badge && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0 ${badgeColor(item.badge)}`}>
                            {item.badge}
                          </span>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            </div>
          );
        })}
      </nav>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <div className="p-3 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.045)" }}>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2.5 p-2.5 rounded-xl mb-2"
              style={{ background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(139,92,246,0.2)" }}>
                <Activity className="w-3.5 h-3.5 text-violet-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">Gemini 2.5 Flash</p>
                <p className="text-[10px] text-violet-400/70">AI Engine Active</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl
            text-[#4A6080] hover:text-[#94A3B8] hover:bg-white/3 transition-all text-xs">
          <motion.div animate={{ rotate: collapsed ? 0 : 180 }} transition={{ duration: 0.3 }}>
            <ChevronRight size={14} />
          </motion.div>
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
