"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertTriangle, FileText, Zap, TrendingUp, TrendingDown,
  Shield, Network, CheckCircle2, Clock, ArrowRight, IndianRupee,
  ChevronDown, Building2, BarChart3
} from "lucide-react";
import Link from "next/link";
import { AreaChart, Area, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from "recharts";

/* ─── Demo Data ──────────────────────────────────────────────────────────── */
const riskData = Array.from({ length: 24 }, (_, i) => ({
  t: i, risk: 35 + Math.sin(i / 3) * 12 + Math.random() * 8,
}));
const activityData = Array.from({ length: 12 }, (_, i) => ({
  t: i, queries: Math.floor(Math.random() * 40 + 10),
}));
const RISK_PIE = [
  { name: "Critical", value: 2,  color: "#F43F5E" },
  { name: "High",     value: 4,  color: "#F59E0B" },
  { name: "Medium",   value: 7,  color: "#3B82F6" },
  { name: "Low",      value: 12, color: "#10B981" },
];
const ALERTS = [
  { id: 1, severity: "critical", msg: "PV-201 statutory inspection 180 days overdue",  time: "2m ago" },
  { id: 2, severity: "high",     msg: "P-101 vibration threshold exceeded — 8.2 mm/s", time: "14m ago" },
  { id: 3, severity: "high",     msg: "OISD-STD-105 lubrication gap detected",          time: "1h ago" },
  { id: 4, severity: "medium",   msg: "Relief valve calibration certificate expired",   time: "3h ago" },
  { id: 5, severity: "medium",   msg: "Training records Q2 2024 missing",              time: "6h ago" },
];
const EQUIPMENT = [
  { id: "P-101",  name: "Pump P-101",         area: "Utilities", status: "critical",    health: 28 },
  { id: "PV-201", name: "Pressure Vessel",     area: "Process",   status: "critical",    health: 45 },
  { id: "C-301",  name: "Compressor C-301",    area: "Process",   status: "warning",     health: 68 },
  { id: "P-102",  name: "Pump P-102",          area: "Utilities", status: "operational", health: 91 },
  { id: "M-101",  name: "Motor M-101",         area: "Utilities", status: "operational", health: 95 },
];
const AGENT_FEED = [
  { agent: "RCA Agent",            action: "Analysed pump bearing failure — 94% confidence",  ts: "30s" },
  { agent: "Compliance Agent",     action: "Detected OISD-STD-105 lubrication gap",           ts: "2m" },
  { agent: "Graph Agent",          action: "Updated 3 knowledge graph relationships",          ts: "5m" },
  { agent: "RAG Agent",            action: "Indexed 12 new document chunks",                   ts: "8m" },
  { agent: "Explainability Agent", action: "Generated confidence card for Q-2047",             ts: "11m" },
];

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const sev = (s: string) => ({
  critical: { cls: "bg-rose-500/10 border-rose-500/20 text-rose-400",   dot: "bg-rose-500" },
  high:     { cls: "bg-amber-500/10 border-amber-500/20 text-amber-400", dot: "bg-amber-500" },
  medium:   { cls: "bg-blue-500/10 border-blue-500/20 text-blue-400",   dot: "bg-blue-500" },
  warning:  { cls: "bg-amber-500/10 border-amber-500/20 text-amber-400", dot: "bg-amber-500" },
}[s] ?? { cls: "bg-slate-500/10 border-slate-500/20 text-slate-400", dot: "bg-slate-500" });

const healthColor = (h: number) => h < 50 ? "#F43F5E" : h < 70 ? "#F59E0B" : "#10B981";

function StatCard({ icon: Icon, label, value, sub, color, trend }: {
  icon: any; label: string; value: string; sub?: string; color: string; trend?: "up"|"down"|null;
}) {
  return (
    <div className="stat-card-premium p-5 flex flex-col justify-between min-h-[120px]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider">{label}</p>
        <motion.div whileHover={{ scale: 1.1, rotate: 5 }}
          className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={16} style={{ color }} />
        </motion.div>
      </div>
      <div>
        <p className="font-mono text-3xl font-bold text-white">{value}</p>
        {sub && (
          <div className="flex items-center gap-1 mt-1">
            {trend === "up"   && <motion.div animate={{ y: [0, -2, 0] }} transition={{ duration: 1.5, repeat: Infinity }}><TrendingUp size={11} className="text-emerald-400" /></motion.div>}
            {trend === "down" && <motion.div animate={{ y: [0, 2, 0] }} transition={{ duration: 1.5, repeat: Infinity }}><TrendingDown size={11} className="text-rose-400" /></motion.div>}
            <p className="text-xs" style={{ color: trend === "up" ? "#10B981" : trend === "down" ? "#F43F5E" : "#4A6080" }}>{sub}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function RiskGauge({ score }: { score: number }) {
  const angle = (score / 100) * 180 - 90;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 110" className="w-48 h-24">
        <defs>
          <linearGradient id="gaugeGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M 10 100 A 90 90 0 0 1 190 100" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="16" strokeLinecap="round" />
        <path d="M 10 100 A 90 90 0 0 1 73 26"   fill="none" stroke="#10B981" strokeWidth="16" strokeLinecap="round" strokeOpacity="0.4" />
        <path d="M 73 26 A 90 90 0 0 1 127 26"   fill="none" stroke="#F59E0B" strokeWidth="16" strokeLinecap="round" strokeOpacity="0.4" />
        <path d="M 127 26 A 90 90 0 0 1 190 100" fill="none" stroke="#F43F5E" strokeWidth="16" strokeLinecap="round" strokeOpacity="0.4" />
        <motion.line initial={{ rotate: -90 }} animate={{ rotate: angle }}
          style={{ transformOrigin: "100px 100px" }}
          x1="100" y1="100" x2="100" y2="22"
          stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
        <motion.circle cx="100" cy="100" r="5" fill="#3B82F6"
          animate={{ r: [5, 6, 5] }} transition={{ duration: 2, repeat: Infinity }} />
      </svg>
      <div className="text-center -mt-2">
        <p className="font-mono text-4xl font-bold text-white">{score}</p>
        <p className="text-xs text-[#4A6080] mt-0.5">Overall Risk Score</p>
        <motion.span className="badge badge-warning mt-2 inline-block"
          animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity }}>
          Moderate Risk
        </motion.span>
      </div>
    </div>
  );
}

/* ─── P5: Business Case Panel ────────────────────────────────────────────── */
const ROI = {
  downtimePrevented: 36,
  costSaved: 1200000,
  complianceAvoided: 2,
  aiQueryCount: 48,
  paybackMonths: 3.2,
  pricePerPlant: 250000,
  scaledSavings: 12000000,
};

function BusinessCasePanel() {
  const [open, setOpen] = useState(false);
  const [showScaled, setShowScaled] = useState(false);

  return (
    <div className="col-span-12 rounded-2xl overflow-hidden"
      style={{ border: "1px solid rgba(16,185,129,0.12)", background: "rgba(16,185,129,0.03)" }}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-white/2 transition-colors">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.2)" }}>
          <IndianRupee size={15} className="text-emerald-400" />
        </div>
        <div className="flex-1 text-left">
          <p className="text-sm font-bold text-white">ROI at this facility — 12 months</p>
          <p className="text-xs text-[#4A6080]">Business case · Impact analysis · Pricing</p>
        </div>
        <span className="badge badge-success mr-2">₹12L saved this month</span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={15} className="text-[#4A6080]" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden"
            style={{ borderTop: "1px solid rgba(16,185,129,0.08)" }}>
            <div className="p-5">
              <div className="grid grid-cols-4 gap-4 mb-4">
                {[
                  { label: "Downtime Prevented",        value: `${ROI.downtimePrevented} hrs`,   color: "#3B82F6",  icon: Clock },
                  { label: "Cost Saved",                 value: `₹${(ROI.costSaved/100000).toFixed(0)}L`, color: "#10B981", icon: IndianRupee },
                  { label: "Compliance Incidents Avoided", value: `${ROI.complianceAvoided}`,    color: "#F59E0B",  icon: Shield },
                  { label: "Expert Calls Replaced",     value: `${ROI.aiQueryCount} queries`,    color: "#8B5CF6",  icon: Zap },
                ].map(c => {
                  const Icon = c.icon;
                  return (
                    <div key={c.label} className="p-3 rounded-xl"
                      style={{ background: `${c.color}08`, border: `1px solid ${c.color}15` }}>
                      <div className="flex items-center gap-2 mb-1.5">
                        <Icon size={12} style={{ color: c.color }} />
                        <p className="text-[11px] text-[#4A6080]">{c.label}</p>
                      </div>
                      <p className="font-mono text-xl font-bold" style={{ color: c.color }}>{c.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Pricing */}
                <div className="p-4 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.1)" }}>
                  <p className="text-[11px] font-bold text-blue-400 mb-2">Pricing</p>
                  <p className="font-mono text-2xl font-bold text-white">₹2.5L<span className="text-sm text-[#4A6080]">/plant/mo</span></p>
                  <p className="text-xs text-[#4A6080] mt-1.5">Payback period: <span className="text-emerald-400 font-mono font-bold">{ROI.paybackMonths} months</span></p>
                  <div className="mt-3 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: "73%" }} transition={{ duration: 1 }}
                      className="h-full bg-emerald-400 rounded-full" />
                  </div>
                  <p className="text-[10px] text-[#4A6080] mt-1">8.4× ROI over 12 months</p>
                </div>

                {/* Scale button */}
                <div className="p-4 rounded-xl flex flex-col justify-between"
                  style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.12)" }}>
                  <p className="text-[11px] font-bold text-violet-400 mb-2">Scale Projection</p>
                  {!showScaled ? (
                    <>
                      <p className="text-xs text-[#4A6080] mb-3">See projected savings across a wider portfolio</p>
                      <button onClick={() => setShowScaled(true)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-violet-400 transition-all"
                        style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)" }}>
                        <Building2 size={12} /> Scale to 10 plants <ArrowRight size={12} />
                      </button>
                    </>
                  ) : (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                      <p className="text-xs text-[#4A6080] mb-1">10 plants · Annual savings</p>
                      <p className="font-mono text-2xl font-bold text-violet-400">₹{(ROI.scaledSavings/10000000).toFixed(1)} Cr</p>
                      <Link href="/scale-estimator" className="text-[11px] text-violet-400/70 hover:text-violet-400 flex items-center gap-1 mt-2 transition-colors">
                        Full estimator <ArrowRight size={10} />
                      </Link>
                    </motion.div>
                  )}
                </div>

                {/* Competitive advantage */}
                <div className="p-4 rounded-xl" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.1)" }}>
                  <p className="text-[11px] font-bold text-amber-400 mb-2">vs. Status Quo</p>
                  <div className="space-y-2">
                    {[
                      { label: "Expert consultant cost", value: "₹8L/mo", saved: true },
                      { label: "Unplanned downtime",     value: "-36 hrs", saved: true },
                      { label: "Compliance penalties",   value: "₹0 fines", saved: true },
                    ].map(r => (
                      <div key={r.label} className="flex items-center justify-between">
                        <span className="text-[11px] text-[#4A6080]">{r.label}</span>
                        <span className="font-mono text-[11px] font-bold text-emerald-400">{r.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function DashboardPage() {
  const [riskScore] = useState(62);
  const [liveTime, setLiveTime] = useState("");
  useEffect(() => {
    const update = () => setLiveTime(new Date().toLocaleTimeString());
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  const variants = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6">
      {/* Header */}
      <motion.div initial="hidden" animate="show" variants={variants}
        className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white dashboard-header-accent">Operations Brain</h1>
          <p className="text-sm text-[#4A6080] mt-2">ForgeMind AI · Industrial Intelligence Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.div whileHover={{ scale: 1.02 }}
            className="live-indicator flex items-center gap-2 px-3 py-2 rounded-xl text-xs">
            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-emerald-400 font-medium" suppressHydrationWarning>Live · {liveTime}</span>
          </motion.div>
          <Link href="/copilot">
            <motion.button whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
              className="btn-primary btn-glow flex items-center gap-2 py-2.5 px-4 text-sm">
              <Zap size={14} /> Ask AI
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Bento Grid */}
      <motion.div initial="hidden" animate="show" variants={variants} transition={{ delay: 0.05 }}
        className="grid grid-cols-12 gap-4">

        {/* Risk Gauge */}
        <div className="col-span-3 gauge-glass p-6 flex flex-col items-center justify-center">
          <RiskGauge score={riskScore} />
        </div>

        {/* Stat Cards */}
        <div className="col-span-6 grid grid-cols-3 gap-4">
          <StatCard icon={AlertTriangle} label="Active Alerts"    value="5"     sub="2 critical"          color="#F43F5E" trend="up"   />
          <StatCard icon={FileText}      label="Docs Indexed"     value="1,247" sub="+12 today"           color="#3B82F6" trend="up"   />
          <StatCard icon={Shield}        label="Compliance Score" value="72%"   sub="-3% this week"       color="#F59E0B" trend="down" />
          <StatCard icon={Activity}      label="AI Queries Today" value="48"    sub="↑ 23% vs yesterday"  color="#10B981" trend="up"   />
          <StatCard icon={Network}       label="Graph Nodes"      value="847"   sub="Active entities"     color="#06B6D4"              />
          <StatCard icon={CheckCircle2}  label="AI Accuracy"      value="94%"   sub="7-day avg"           color="#8B5CF6" trend="up"   />
        </div>

        {/* Risk Trend */}
        <div className="col-span-3 glass-section p-5">
          <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider mb-4">Risk Trend — 24h</p>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={riskData}>
              <defs>
                <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#F43F5E" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip contentStyle={{ background: "rgba(8,24,40,0.95)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 12, color: "#F0F6FF", fontSize: 12 }} />
              <Area type="monotone" dataKey="risk" stroke="#F43F5E" strokeWidth={2} fill="url(#rg)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Equipment Health */}
        <div className="col-span-4 glass-section p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-white section-header-underline">Equipment Health</p>
            <Link href="/rca" className="text-xs text-blue-400 flex items-center gap-1 hover:text-blue-300 transition-colors group">
              View RCA <ArrowRight size={11} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="space-y-3.5">
            {EQUIPMENT.map(eq => {
              const s = sev(eq.status);
              const hc = healthColor(eq.health);
              return (
                <div key={eq.id} className="flex items-center gap-3 group">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-white group-hover:text-blue-200 transition-colors truncate">{eq.name}</span>
                      <span className="font-mono text-xs font-bold flex-shrink-0 ml-2" style={{ color: hc }}>{eq.health}%</span>
                    </div>
                    <div className="health-bar-bg">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${eq.health}%` }}
                        transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
                        className="health-bar-fill" style={{ background: hc }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alerts Feed */}
        <div className="col-span-5 glass-section p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-white section-header-underline">Active Alerts</p>
            <motion.span className="badge badge-danger" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              {ALERTS.filter(a => a.severity === "critical").length} critical
            </motion.span>
          </div>
          <div className="space-y-2">
            {ALERTS.map((alert, i) => {
              const s = sev(alert.severity);
              return (
                <motion.div key={alert.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border ${s.cls}`}>
                  <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${s.dot}`} />
                  <p className="text-xs text-white/90 leading-snug flex-1">{alert.msg}</p>
                  <span className="text-[10px] text-[#4A6080] flex-shrink-0 flex items-center gap-1">
                    <Clock size={9} />{alert.time}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="col-span-3 glass-section p-5">
          <p className="text-sm font-bold text-white mb-4 section-header-underline">Risk Distribution</p>
          <div className="flex flex-col items-center">
            <PieChart width={150} height={150}>
              <Pie data={RISK_PIE} cx={75} cy={75} innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                {RISK_PIE.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.85} />)}
              </Pie>
            </PieChart>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2 w-full">
              {RISK_PIE.map(d => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 3, repeat: Infinity }}
                    className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-[10px] text-[#4A6080]">{d.name}</span>
                  <span className="font-mono text-[10px] text-white ml-auto">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agent Activity */}
        <div className="col-span-5 glass-section p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-white section-header-underline">Agent Activity</p>
            <ResponsiveContainer width={80} height={30}>
              <AreaChart data={activityData}>
                <defs>
                  <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="queries" stroke="#3B82F6" strokeWidth={1.5} fill="url(#ag)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-0">
            {AGENT_FEED.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="agent-feed-item flex items-start gap-2.5">
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                  className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(139,92,246,0.15)" }}>
                  <Zap size={11} className="text-violet-400" />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-semibold text-blue-400">{f.agent}</p>
                  <p className="text-xs text-[#94A3B8] leading-snug mt-0.5">{f.action}</p>
                </div>
                <span className="text-[10px] text-[#4A6080] flex-shrink-0 mt-0.5">{f.ts} ago</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Graph Summary */}
        <div className="col-span-4 glass-section p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-white section-header-underline">Knowledge Graph</p>
            <Link href="/knowledge-graph" className="text-xs text-blue-400 flex items-center gap-1 hover:text-blue-300 transition-colors group">
              Explore <ArrowRight size={11} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Equipment",     value: 5,  color: "#3B82F6" },
              { label: "Failures",      value: 4,  color: "#F43F5E" },
              { label: "Root Causes",   value: 3,  color: "#8B5CF6" },
              { label: "Regulations",   value: 3,  color: "#F59E0B" },
              { label: "Actions Open",  value: 3,  color: "#10B981" },
              { label: "Relationships", value: 21, color: "#06B6D4" },
            ].map(n => (
              <motion.div key={n.label} whileHover={{ scale: 1.03, y: -1 }}
                className="p-3 rounded-xl flex items-center justify-between cursor-default"
                style={{ background: `${n.color}08`, border: `1px solid ${n.color}15` }}>
                <span className="text-[10px] text-[#4A6080]">{n.label}</span>
                <span className="font-mono text-base font-bold" style={{ color: n.color }}>{n.value}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Quick Nav */}
        <div className="col-span-3 glass-section p-5">
          <p className="text-sm font-bold text-white mb-4 section-header-underline">Quick Access</p>
          <div className="space-y-1.5">
            {[
              { href: "/scale-estimator", label: "Scale Estimator", icon: BarChart3, color: "#8B5CF6" },
              { href: "/compliance",      label: "Compliance Check", icon: Shield,   color: "#F59E0B" },
              { href: "/rca",             label: "RCA Investigation", icon: Activity, color: "#F43F5E" },
            ].map(item => {
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href}>
                  <motion.div whileHover={{ x: 4 }}
                    className="quick-nav-item flex items-center gap-3 p-3 cursor-pointer group">
                    <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${item.color}15` }}>
                      <Icon size={14} style={{ color: item.color }} />
                    </div>
                    <span className="text-xs text-[#94A3B8] group-hover:text-white transition-colors flex-1">{item.label}</span>
                    <motion.div animate={{ x: [0, 3, 0] }} transition={{ duration: 2, repeat: Infinity }} className="flex-shrink-0">
                      <ArrowRight size={12} className="text-[#4A6080] group-hover:text-blue-400 transition-colors" />
                    </motion.div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* P5: Business Case Panel — full width at bottom */}
        <BusinessCasePanel />
      </motion.div>
    </div>
  );
}
