"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, XCircle, CheckCircle2, AlertTriangle, ChevronDown, Download, RefreshCw, FileText } from "lucide-react";

const DATA = {
  score: 72.4,
  items: [
    { reg: "Factory Act 1948",   std: "Section 31 — Explosive Dust",     status: "compliant",     sev: "low",      evidence: ["Safety Inspection 2024-Q1","Fire NOC 2024"], gaps: [], actions: [] },
    { reg: "OISD-STD-105",       std: "Rotating Equipment Maintenance",   status: "non_compliant", sev: "high",     evidence: ["P-101 Maintenance Log"], gaps: ["Lubrication 94 days (max 30)","Vibration sensors missing on 3 pumps","CMMS not updated for 4 assets"], actions: ["Install vibration sensors on P-101, P-102, P-103","Update CMMS maintenance schedules immediately","Conduct lubrication audit for all rotating equipment"] },
    { reg: "PESO",               std: "Static Equipment Inspection",      status: "gap",           sev: "critical", evidence: ["PV-201 Inspection 2022"], gaps: ["PV-201 statutory inspection 180 days overdue","Relief valve calibration certificate expired"], actions: ["Schedule PV-201 inspection immediately","Calibrate all relief valves before operation"] },
    { reg: "OISD-GDN-192",       std: "Process Safety Management",        status: "compliant",     sev: "low",      evidence: ["PSM Audit 2024-02","HAZOP 2023"], gaps: [], actions: [] },
    { reg: "IS 14846",           std: "Centrifugal Pump Performance",     status: "non_compliant", sev: "medium",   evidence: ["P-101 Test 2023"], gaps: ["P-101 operating at 112% rated capacity"], actions: ["Reduce P-101 flow to ≤ 95% rated capacity"] },
  ],
  missing: ["Mechanical Integrity Plan (MIP)","Emergency Response Procedure 2024","Training Records Q2 2024","PV-201 Statutory Inspection Certificate"],
};

const statusMap: Record<string, { icon: any; label: string; cls: string; bg: string }> = {
  compliant:     { icon: CheckCircle2, label: "Compliant",     cls: "text-emerald-400", bg: "rgba(16,185,129,0.08)"  },
  non_compliant: { icon: XCircle,      label: "Non-Compliant", cls: "text-rose-400",    bg: "rgba(244,63,94,0.08)"  },
  gap:           { icon: AlertTriangle, label: "Gap",          cls: "text-amber-400",   bg: "rgba(245,158,11,0.08)" },
};
const sevBadge: Record<string, string> = { critical: "badge-critical", high: "badge-danger", medium: "badge-warning", low: "badge-success" };

function ComplianceCard({ item }: { item: typeof DATA.items[0] }) {
  const [open, setOpen] = useState(false);
  const s = statusMap[item.status] ?? statusMap.gap;
  const Icon = s.icon;
  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 p-4 text-left hover:bg-white/2 transition-colors">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
          <Icon size={18} className={s.cls} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-bold text-white">{item.reg}</p>
            <span className={`badge ${item.status === "compliant" ? "badge-success" : item.status === "gap" ? "badge-warning" : "badge-danger"}`}>
              {s.label}
            </span>
            <span className={`badge ${sevBadge[item.sev]}`}>{item.sev}</span>
          </div>
          <p className="text-xs text-[#4A6080] mt-0.5">{item.std}</p>
        </div>
        {item.gaps.length > 0 && (
          <span className="badge badge-danger flex-shrink-0">{item.gaps.length} gaps</span>
        )}
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={15} className="text-[#4A6080]" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4 space-y-4" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              {item.evidence.length > 0 && (
                <div className="pt-3">
                  <p className="text-[10px] font-semibold text-[#4A6080] uppercase tracking-wider mb-2">Evidence</p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.evidence.map(e => <span key={e} className="badge badge-info">{e}</span>)}
                  </div>
                </div>
              )}
              {item.gaps.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold text-[#4A6080] uppercase tracking-wider mb-2">Gaps Identified</p>
                  <div className="space-y-1.5">
                    {item.gaps.map((g, i) => (
                      <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl"
                        style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.12)" }}>
                        <XCircle size={12} className="text-rose-400 flex-shrink-0 mt-0.5" />
                        <span className="text-xs text-[#94A3B8]">{g}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {item.actions.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold text-[#4A6080] uppercase tracking-wider mb-2">Corrective Actions</p>
                  <div className="space-y-1.5">
                    {item.actions.map((a, i) => (
                      <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl"
                        style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.12)" }}>
                        <span className="font-mono text-xs font-bold text-amber-400 flex-shrink-0 w-4">{i+1}.</span>
                        <span className="text-xs text-[#94A3B8]">{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function CompliancePage() {
  const [loading, setLoading] = useState(false);
  const compliant = DATA.items.filter(i => i.status === "compliant").length;
  const total = DATA.items.length;

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Compliance Intelligence</h1>
          <p className="text-sm text-[#4A6080] mt-0.5">Factory Act · OISD · PESO · IS Standards — Real-time gap analysis</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={async () => { setLoading(true); await new Promise(r=>setTimeout(r,2000)); setLoading(false); }}
            className="btn-ghost flex items-center gap-2 py-2 px-4 text-sm">
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
            {loading ? "Checking…" : "Re-check"}
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm">
            <Download size={13} /> Export Audit Package
          </motion.button>
        </div>
      </motion.div>

      {/* Score Row */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="grid grid-cols-4 gap-4">
        {/* Score card */}
        <div className="col-span-1 glass-card p-6 flex flex-col items-center justify-center text-center">
          <div className="relative w-28 h-28 mb-3">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
              <motion.circle cx="50" cy="50" r="40" fill="none"
                stroke={DATA.score > 75 ? "#10B981" : DATA.score > 50 ? "#F59E0B" : "#EF4444"}
                strokeWidth="10" strokeLinecap="round"
                strokeDasharray={`${DATA.score * 2.51} 251`}
                initial={{ strokeDasharray: "0 251" }}
                animate={{ strokeDasharray: `${DATA.score * 2.51} 251` }}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="font-mono text-2xl font-bold text-amber-400">{DATA.score.toFixed(0)}</p>
              <p className="text-[10px] text-[#4A6080]">/ 100</p>
            </div>
          </div>
          <p className="text-sm font-bold text-white">Compliance Score</p>
          <span className="badge badge-warning mt-2">Not Audit Ready</span>
        </div>

        {/* Stat cards */}
        {[
          { label: "Compliant", value: compliant, sub: `of ${total} regulations`, color: "#10B981", badge: "badge-success" },
          { label: "Gaps Found", value: total - compliant, sub: "requiring action",  color: "#F43F5E", badge: "badge-danger" },
          { label: "Missing Docs", value: DATA.missing.length, sub: "documents needed", color: "#F59E0B", badge: "badge-warning" },
        ].map(c => (
          <div key={c.label} className="glass-card p-6">
            <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-3">{c.label}</p>
            <p className="font-mono text-4xl font-bold" style={{ color: c.color }}>{c.value}</p>
            <p className="text-xs text-[#4A6080] mt-1">{c.sub}</p>
          </div>
        ))}
      </motion.div>

      {/* Main content */}
      <div className="grid grid-cols-3 gap-5">
        {/* Compliance cards */}
        <div className="col-span-2 space-y-3">
          <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider">Regulatory Status</p>
          {DATA.items.map((item, i) => (
            <motion.div key={item.reg} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}>
              <ComplianceCard item={item} />
            </motion.div>
          ))}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Missing docs */}
          <div className="glass-card p-5 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
              <FileText size={14} className="text-amber-400" />
              <p className="text-sm font-bold text-white">Missing Documents</p>
              <span className="badge badge-warning ml-auto">{DATA.missing.length}</span>
            </div>
            <div className="space-y-2">
              {DATA.missing.map(d => (
                <div key={d} className="flex items-start gap-2 p-3 rounded-xl"
                  style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.12)" }}>
                  <AlertTriangle size={12} className="text-amber-400 flex-shrink-0 mt-0.5" />
                  <span className="text-xs text-[#94A3B8]">{d}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Coverage bars */}
          <div className="glass-card p-5 rounded-2xl">
            <p className="text-sm font-bold text-white mb-4">Coverage by Standard</p>
            <div className="space-y-3">
              {DATA.items.map(item => {
                const score = item.status === "compliant" ? 100 : item.status === "non_compliant" ? 35 : 15;
                const color = score > 80 ? "#10B981" : score > 50 ? "#F59E0B" : "#EF4444";
                return (
                  <div key={item.reg}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-[#64748B]">{item.reg}</span>
                      <span className="font-mono text-xs font-bold" style={{ color }}>{score}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }} className="h-full rounded-full" style={{ background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
