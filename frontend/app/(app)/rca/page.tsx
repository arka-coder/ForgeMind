"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, ArrowRight, FileText, Shield, Wrench, ChevronDown } from "lucide-react";

/* ─── Data ───────────────────────────────────────────────────────────────── */
const WHY_CHAIN = [
  { level: 1, q: "Why did Pump P-101 fail?",             a: "The bearing assembly experienced catastrophic failure due to metal fatigue.",                                 evidence: ["Inspection IR-2024-089", "Vibration Log VL-2024-Q1"] },
  { level: 2, q: "Why did the bearing have metal fatigue?", a: "Excessive vibration (8.2 mm/s RMS vs 4.5 mm/s threshold) for 72 continuous hours caused accelerated wear.", evidence: ["Vibration Sensor 2024-03-13", "OEM Manual §4.2"] },
  { level: 3, q: "Why was there excessive vibration?",     a: "Pump-motor coupling misalignment of 0.3 mm (limit: 0.05 mm) caused rotational imbalance.",                evidence: ["Alignment Report ACR-2024-01", "Inspection IR-2024-011"] },
  { level: 4, q: "Why was the coupling misaligned?",       a: "Inadequate lubrication caused bearing creep, shifting the pump shaft over 3 months.",                       evidence: ["Lubrication Log LL-2023-Q4", "Work Order MW-2024-007"] },
  { level: 5, q: "Why was lubrication inadequate?",        a: "Last service was 94 days ago (required: every 30 days). No automated CMMS reminders configured.",            evidence: ["CMMS Work Order History", "PM Schedule PMS-2023"] },
];

const ROOT_CAUSES = [
  "Breakdown of preventive maintenance scheduling system",
  "No automated lubrication alerts in CMMS",
  "Vibration monitoring not configured on critical assets",
];
const CONTRIB = [
  "Operating at 112% rated capacity since Dec 2023",
  "Ambient temperature exceeded design limits (52°C vs 45°C max)",
  "Seal wear not actioned from January inspection report",
];
const ACTIONS = [
  { label: "Replace SKF 6312-2RS1 bearing",       priority: "immediate", done: false },
  { label: "Re-align coupling to < 0.05 mm",       priority: "immediate", done: false },
  { label: "Configure CMMS lubrication alerts (25-day cycle)", priority: "short",     done: false },
  { label: "Install online vibration sensor",       priority: "short",     done: false },
  { label: "Reduce P-101 load to ≤ 95% capacity",  priority: "ongoing",   done: false },
];
const FISHBONE = {
  effect: "Bearing Failure — P-101",
  branches: [
    { label: "Maintenance", causes: ["Lube overdue 94 days", "No CMMS reminders", "PM schedule gaps"] },
    { label: "Operations",  causes: ["112% overload", "High temp 52°C", "Ignored vibration alarm"] },
    { label: "Equipment",   causes: ["Coupling misaligned", "Seal wear", "Bearing fatigue"] },
    { label: "Process",     causes: ["No vibration baseline", "Asset criticality gap", "No auto-shutdown"] },
  ],
};

const priorityBadge = (p: string) => ({
  immediate: "badge-danger",
  short:     "badge-warning",
  ongoing:   "badge-info",
}[p] ?? "badge-neutral");

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function RCAPage() {
  const [activeWhy, setActiveWhy] = useState<number|null>(null);

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.2)" }}>
              <AlertTriangle size={18} className="text-rose-400" />
            </div>
            <h1 className="font-display font-bold text-3xl text-white">Root Cause Analysis</h1>
            <span className="badge badge-danger">Critical</span>
          </div>
          <p className="text-sm text-[#4A6080] ml-12">Pump P-101 · Bearing Failure · 2024-03-15</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="glass-sm px-4 py-2.5 rounded-xl text-center">
            <p className="font-mono text-2xl font-bold text-emerald-400">94%</p>
            <p className="text-[10px] text-[#4A6080]">Confidence</p>
          </div>
        </div>
      </motion.div>

      {/* 3-column layout */}
      <div className="grid grid-cols-12 gap-5">

        {/* LEFT — 5-Why Chain */}
        <div className="col-span-4 space-y-2">
          <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">5-Why Analysis</p>
          {WHY_CHAIN.map((w, i) => (
            <motion.div key={w.level} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}>
              {/* Connector */}
              {i > 0 && (
                <div className="flex justify-center">
                  <motion.div className="w-px h-6 relative overflow-hidden"
                    style={{ background: "rgba(59,130,246,0.2)" }}>
                    <motion.div animate={{ y: ["-100%", "200%"] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                      className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-500 to-transparent" />
                  </motion.div>
                </div>
              )}
              <button onClick={() => setActiveWhy(activeWhy === i ? null : i)}
                className="w-full text-left glass-card p-4 rounded-2xl hover:border-blue-500/20 transition-all group">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.2)" }}>
                    <span className="font-mono text-xs font-bold text-blue-400">{w.level}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-[#94A3B8] mb-1 group-hover:text-white transition-colors">{w.q}</p>
                    <p className="text-xs text-[#4A6080] leading-relaxed">{w.a}</p>
                    {activeWhy === i && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                        className="mt-3 flex flex-wrap gap-1.5">
                        {w.evidence.map(e => (
                          <span key={e} className="badge badge-info">{e}</span>
                        ))}
                      </motion.div>
                    )}
                  </div>
                  <ChevronDown size={14} className={`text-[#4A6080] flex-shrink-0 mt-1 transition-transform ${activeWhy === i ? "rotate-180" : ""}`} />
                </div>
              </button>
            </motion.div>
          ))}
        </div>

        {/* CENTER — Fishbone */}
        <div className="col-span-4">
          <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">Fishbone Diagram</p>
          <div className="glass-card p-5 rounded-2xl">
            {/* Effect */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl"
                style={{ background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.25)" }}>
                <AlertTriangle size={16} className="text-rose-400" />
                <span className="text-sm font-bold text-rose-300">{FISHBONE.effect}</span>
              </div>
            </div>
            {/* Branches */}
            <div className="grid grid-cols-2 gap-3">
              {FISHBONE.branches.map((branch, i) => (
                <motion.div key={branch.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-3 rounded-xl" style={{ background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.1)" }}>
                  <p className="text-[11px] font-bold text-blue-400 mb-2">{branch.label}</p>
                  <div className="space-y-1">
                    {branch.causes.map(c => (
                      <div key={c} className="flex items-start gap-1.5">
                        <div className="w-1 h-1 rounded-full bg-blue-500/50 flex-shrink-0 mt-1.5" />
                        <span className="text-[11px] text-[#64748B] leading-snug">{c}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
            {/* Central spine */}
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(59,130,246,0.05), rgba(244,63,94,0.3))" }} />
              <ArrowRight size={14} className="text-rose-400 flex-shrink-0" />
            </div>
          </div>
        </div>

        {/* RIGHT — Analysis */}
        <div className="col-span-4 space-y-4">
          {/* Root Causes */}
          <div>
            <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">Root Causes Identified</p>
            <div className="space-y-2">
              {ROOT_CAUSES.map((rc, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2.5 p-3 rounded-xl"
                  style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.12)" }}>
                  <AlertTriangle size={13} className="text-rose-400 flex-shrink-0 mt-0.5" />
                  <span className="text-xs text-[#94A3B8]">{rc}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Contributing */}
          <div>
            <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">Contributing Factors</p>
            <div className="space-y-2">
              {CONTRIB.map((c, i) => (
                <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl"
                  style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.12)" }}>
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0 mt-1.5" />
                  <span className="text-xs text-[#94A3B8]">{c}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Corrective Actions */}
          <div>
            <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">Corrective Actions</p>
            <div className="space-y-2">
              {ACTIONS.map((a, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="flex items-center gap-2.5 p-3 rounded-xl"
                  style={{ background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.1)" }}>
                  <Wrench size={12} className="text-emerald-400 flex-shrink-0" />
                  <span className="text-xs text-[#94A3B8] flex-1">{a.label}</span>
                  <span className={`badge ${priorityBadge(a.priority)} flex-shrink-0`}>{a.priority}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Evidence package */}
          <div className="p-4 rounded-2xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.12)" }}>
            <p className="text-xs font-semibold text-blue-400 mb-2 flex items-center gap-1.5">
              <FileText size={12} /> Evidence Package
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["IR-2024-089","VL-2024-Q1","ACR-2024-01","LL-2023-Q4","MW-2024-007"].map(e => (
                <span key={e} className="badge badge-info">{e}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
