"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, TrendingUp, Building2, FileText, Zap, IndianRupee, Clock, ChevronRight } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";

/* ─── Math constants ─────────────────────────────────────────────────────── */
const MTBF_DAYS        = 18.4;   // Mean time between failures
const AI_REDUCTION_PCT = 0.05;   // 5% reduction per plant
const COST_PER_EVENT   = 200000; // ₹2L per downtime event
const QUERIES_PER_DOC  = 2.3;    // avg queries per indexed doc per month

function calcMetrics(plants: number, docsPerPlant: number) {
  const totalDocs    = plants * docsPerPlant;
  const events       = (365 / MTBF_DAYS) * plants;
  const prevented    = events * Math.min(AI_REDUCTION_PCT * plants, 0.4); // cap at 40%
  const costSavings  = prevented * COST_PER_EVENT;
  const graphNodes   = totalDocs * 4.7;
  const queriesMonth = totalDocs * QUERIES_PER_DOC;
  const downtimeSaved = prevented * 8;  // 8 hrs avg per event
  return { totalDocs, events: Math.round(events), prevented: Math.round(prevented), costSavings, graphNodes: Math.round(graphNodes), queriesMonth: Math.round(queriesMonth), downtimeSaved: Math.round(downtimeSaved) };
}

function formatCrore(n: number) {
  if (n >= 10_000_000) return `₹${(n/10_000_000).toFixed(1)} Cr`;
  if (n >= 100_000)    return `₹${(n/100_000).toFixed(1)} L`;
  return `₹${n.toLocaleString("en-IN")}`;
}
function formatNum(n: number) {
  if (n >= 1000) return `${(n/1000).toFixed(1)}k`;
  return n.toLocaleString();
}

/* ─── India Map Dots (simple SVG approximation) ──────────────────────────── */
const PLANT_POSITIONS = [
  // (x,y) as % of SVG viewbox 0-100
  [52, 22],[48, 30],[60, 35],[45, 40],[55, 42],[42, 50],[65, 45],[38, 55],[58, 58],[70, 38],
  [35, 45],[62, 28],[50, 62],[40, 32],[68, 52],[75, 42],[30, 40],[55, 70],[45, 65],[65, 62],
  [50, 75],[38, 68],[62, 72],[48, 18],[56, 50],[44, 58],[72, 30],[32, 58],[58, 80],[66, 80],
  [78, 55],[25, 50],[60, 90],[50, 88],[42, 80],[35, 72],[68, 68],[54, 35],[46, 28],[80, 48],
  [28, 32],[76, 62],[52, 56],[48, 45],[40, 75],[65, 75],[56, 65],[38, 48],[70, 72],[55, 28],
];

function IndiaMapDots({ plants }: { plants: number }) {
  const visible = PLANT_POSITIONS.slice(0, plants);
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      {/* Simplified India outline */}
      <path d="M35,12 L65,12 L75,20 L80,35 L78,48 L72,60 L68,75 L60,90 L50,95 L40,90 L32,75 L28,60 L22,48 L20,35 L25,20 Z"
        fill="rgba(59,130,246,0.05)" stroke="rgba(59,130,246,0.15)" strokeWidth="0.5" />
      {/* Animating dots */}
      <AnimatePresence>
        {visible.map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r={1.8}
            initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: i * 0.03 }}
            fill="#3B82F6" fillOpacity={0.8}>
            <animate attributeName="r" values="1.8;2.4;1.8" dur="3s" repeatCount="indefinite" begin={`${i * 0.1}s`} />
          </motion.circle>
        ))}
      </AnimatePresence>
    </svg>
  );
}

/* ─── Slider ─────────────────────────────────────────────────────────────── */
function FancySlider({ label, min, max, value, onChange, format }: {
  label: string; min: number; max: number; value: number;
  onChange: (n: number) => void; format: (n: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#4A6080]">{label}</span>
        <span className="font-mono text-sm font-bold text-white">{format(value)}</span>
      </div>
      <div className="relative h-2 rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
        <motion.div className="absolute left-0 top-0 h-full rounded-full"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg,#3B82F6,#06B6D4)" }} />
        <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
        <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-blue-500 shadow-lg pointer-events-none"
          style={{ left: `calc(${pct}% - 8px)`, boxShadow: "0 0 12px rgba(59,130,246,0.5)" }} />
      </div>
      <div className="flex justify-between text-[10px] text-[#2D4A6B]">
        <span>{format(min)}</span><span>{format(max)}</span>
      </div>
    </div>
  );
}

/* ─── Metric Card ────────────────────────────────────────────────────────── */
function MetricCard({ icon: Icon, label, value, sub, color }: { icon: any; label: string; value: string; sub: string; color: string }) {
  return (
    <div className="glass-card p-4 rounded-2xl">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${color}15` }}>
          <Icon size={14} style={{ color }} />
        </div>
        <p className="text-[11px] text-[#4A6080] font-medium">{label}</p>
      </div>
      <p className="font-mono text-2xl font-bold text-white">{value}</p>
      <p className="text-[11px] text-[#4A6080] mt-0.5">{sub}</p>
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function ScaleEstimatorPage() {
  const [plants, setPlants]         = useState(10);
  const [docsPerPlant, setDocs]     = useState(500);
  const [showROI, setShowROI]       = useState(false);
  const m = calcMetrics(plants, docsPerPlant);

  // Build savings chart
  const chartData = Array.from({ length: 12 }, (_, i) => ({
    month: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i],
    savings: Math.round((m.costSavings / 12) * (i + 1) / 100000),
  }));

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Scale Estimator</h1>
          <p className="text-sm text-[#4A6080] mt-0.5">Project ForgeMind AI impact across your industrial portfolio</p>
        </div>
        <div className="badge badge-violet flex items-center gap-1.5">
          <BarChart3 size={11} /> Impact Modelling
        </div>
      </motion.div>

      <div className="grid grid-cols-12 gap-5">
        {/* Left — controls */}
        <div className="col-span-4 space-y-5">
          {/* Sliders */}
          <div className="glass-card p-5 rounded-2xl space-y-5">
            <p className="text-sm font-bold text-white">Input Parameters</p>
            <FancySlider label="Number of Plants" min={1} max={500} value={plants} onChange={setPlants} format={n => `${n} plant${n !== 1 ? "s" : ""}`} />
            <FancySlider label="Avg Documents per Plant" min={50} max={5000} value={docsPerPlant} onChange={setDocs} format={n => n >= 1000 ? `${(n/1000).toFixed(1)}k docs` : `${n} docs`} />
            <div className="p-3 rounded-xl text-xs" style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.12)" }}>
              <p className="text-amber-400 font-semibold mb-1">Assumptions</p>
              <p className="text-[#4A6080]">MTBF: 18.4 days · AI reduction: 5%/plant (capped 40%) · Avg downtime cost: ₹2L/event · 8 hrs/event</p>
            </div>
          </div>

          {/* Pricing card */}
          <div className="glass-card p-5 rounded-2xl">
            <p className="text-sm font-bold text-white mb-3">Pricing</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span className="text-xs text-[#4A6080]">Per plant / month</span>
                <span className="font-mono text-sm font-bold text-white">₹2.5L</span>
              </div>
              <div className="flex items-center justify-between py-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span className="text-xs text-[#4A6080]">Annual for {plants} plant{plants !== 1?"s":""}</span>
                <span className="font-mono text-sm font-bold text-white">{formatCrore(plants * 250000 * 12)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-[#4A6080]">Payback period</span>
                <span className="font-mono text-sm font-bold text-emerald-400">
                  {(plants * 250000 * 12 / m.costSavings * 12).toFixed(1)} months
                </span>
              </div>
            </div>
            <div className="mt-3 p-2.5 rounded-xl text-center" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.15)" }}>
              <p className="text-[11px] text-emerald-400 font-semibold">ROI: {Math.round(m.costSavings / (plants * 250000 * 12) * 100 - 100)}% Year 1</p>
            </div>
          </div>
        </div>

        {/* Center — Map */}
        <div className="col-span-4">
          <div className="glass-card p-5 rounded-2xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 size={16} className="text-blue-400" /> Plant Coverage
              </p>
              <span className="font-mono text-lg font-bold text-blue-400">{plants}</span>
            </div>
            <div className="flex-1 relative min-h-64">
              <IndiaMapDots plants={Math.min(plants, 50)} />
              {plants > 50 && (
                <div className="absolute bottom-2 right-2 badge badge-info">+{plants - 50} more</div>
              )}
            </div>
            <p className="text-[11px] text-center text-[#4A6080] mt-2">
              {plants} plants across India · {formatNum(m.totalDocs)} documents
            </p>
          </div>
        </div>

        {/* Right — metrics */}
        <div className="col-span-4 space-y-3">
          <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider">Projected Impact — Annual</p>
          <MetricCard icon={IndianRupee} label="Cost Savings"        value={formatCrore(m.costSavings)} sub={`${m.prevented} failure events prevented`} color="#10B981" />
          <MetricCard icon={Clock}       label="Downtime Saved"       value={`${formatNum(m.downtimeSaved)} hrs`} sub="Production hours recovered" color="#3B82F6" />
          <MetricCard icon={FileText}    label="Documents Indexed"    value={formatNum(m.totalDocs)} sub={`${formatNum(m.graphNodes)} knowledge graph nodes`} color="#8B5CF6" />
          <MetricCard icon={Zap}         label="AI Queries / Month"   value={formatNum(m.queriesMonth)} sub="Expert queries automated" color="#06B6D4" />
        </div>

        {/* Bottom — savings chart */}
        <div className="col-span-8 glass-card p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-bold text-white">Cumulative Cost Savings (₹ Lakh)</p>
            <span className="font-mono text-lg font-bold text-emerald-400">{formatCrore(m.costSavings)}</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fill: "#4A6080", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:"rgba(8,24,40,0.95)", border:"1px solid rgba(59,130,246,0.15)", borderRadius:12, color:"#F0F6FF", fontSize:12 }} formatter={(v:any) => [`₹${v}L`, "Savings"]} />
              <Area type="monotone" dataKey="savings" stroke="#10B981" strokeWidth={2} fill="url(#sg)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Highlight card */}
        <div className="col-span-4 glass-card p-5 rounded-2xl flex flex-col justify-center">
          <TrendingUp size={28} className="text-emerald-400 mb-3" />
          <p className="font-display font-bold text-3xl text-white mb-1">{formatCrore(m.costSavings)}</p>
          <p className="text-sm text-[#4A6080] mb-4">Estimated annual savings across {plants} plants</p>
          <div className="space-y-2">
            {[
              { label: "Failures prevented", value: `${m.prevented}/yr` },
              { label: "Compliance incidents", value: "~0" },
              { label: "Expert hours saved", value: `${formatNum(m.queriesMonth * 0.3)}/mo` },
            ].map(r => (
              <div key={r.label} className="flex justify-between items-center text-xs">
                <span className="text-[#4A6080]">{r.label}</span>
                <span className="font-mono font-bold text-emerald-400">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
