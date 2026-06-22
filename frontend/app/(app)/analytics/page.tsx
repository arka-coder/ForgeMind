"use client";

import { motion } from "framer-motion";
import {
  BarChart3, TrendingDown, Clock, Zap, Activity
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line, ScatterChart,
  Scatter, ZAxis, Cell
} from "recharts";

// ─── Data ────────────────────────────────────────────────────────────────────
const FAILURE_FREQ = [
  { equipment: "P-101", failures: 6, downtime: 52, cost: 180000 },
  { equipment: "PV-201", failures: 2, downtime: 18, cost: 95000 },
  { equipment: "P-102", failures: 3, downtime: 24, cost: 72000 },
  { equipment: "C-301", failures: 1, downtime: 8, cost: 35000 },
  { equipment: "M-101", failures: 1, downtime: 4, cost: 12000 },
];

const MONTHLY_TREND = [
  { month: "Jul", downtime: 12, maintenance_cost: 45000, incidents: 2 },
  { month: "Aug", downtime: 8, maintenance_cost: 32000, incidents: 1 },
  { month: "Sep", downtime: 28, maintenance_cost: 98000, incidents: 4 },
  { month: "Oct", downtime: 16, maintenance_cost: 58000, incidents: 2 },
  { month: "Nov", downtime: 36, maintenance_cost: 120000, incidents: 5 },
  { month: "Dec", downtime: 24, maintenance_cost: 85000, incidents: 3 },
  { month: "Jan", downtime: 24, maintenance_cost: 78000, incidents: 3 },
  { month: "Feb", downtime: 18, maintenance_cost: 62000, incidents: 2 },
  { month: "Mar", downtime: 52, maintenance_cost: 195000, incidents: 6 },
  { month: "Apr", downtime: 12, maintenance_cost: 45000, incidents: 1 },
  { month: "May", downtime: 8, maintenance_cost: 28000, incidents: 2 },
  { month: "Jun", downtime: 36, maintenance_cost: 110000, incidents: 4 },
];

const RADAR_DATA = [
  { metric: "Reliability", score: 62 },
  { metric: "Safety", score: 78 },
  { metric: "Compliance", score: 72 },
  { metric: "Maintenance", score: 55 },
  { metric: "Efficiency", score: 81 },
  { metric: "Documentation", score: 68 },
];

const FAILURE_CAUSES = [
  { name: "Lubrication", count: 8, pct: 35 },
  { name: "Wear & Tear", count: 5, pct: 22 },
  { name: "Overload", count: 4, pct: 17 },
  { name: "Misalignment", count: 3, pct: 13 },
  { name: "Contamination", count: 2, pct: 9 },
  { name: "Other", count: 1, pct: 4 },
];

const CAUSE_COLORS = ["#EF4444", "#F59E0B", "#8B5CF6", "#3B82F6", "#10B981", "#94A3B8"];

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KPICard({
  title, value, unit, sub, icon: Icon, color, delay
}: {
  title: string; value: string; unit?: string; sub: string;
  icon: any; color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-2xs font-semibold text-text-muted uppercase tracking-wider">{title}</p>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
          <Icon size={15} style={{ color }} />
        </div>
      </div>
      <div className="flex items-end gap-1">
        <p className="text-3xl font-black text-text-primary">{value}</p>
        {unit && <p className="text-base text-text-muted mb-0.5">{unit}</p>}
      </div>
      <p className="text-xs text-text-muted mt-1">{sub}</p>
    </motion.div>
  );
}

// ─── Analytics Page ───────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const CHART_STYLE = {
    background: "transparent",
    border: "none",
    borderRadius: "8px",
    color: "#F1F5F9",
    fontSize: "11px",
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-black text-text-primary">Analytics & Intelligence</h1>
        <p className="text-sm text-text-muted mt-1">
          12-month operational performance — Jun 2023 to Jun 2024
        </p>
      </motion.div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Downtime" value="246" unit="hrs" sub="12 months · 3 critical events"
          icon={Clock} color="#EF4444" delay={0} />
        <KPICard title="Maintenance Cost" value="₹9.57L" sub="Avg ₹79.7K/month"
          icon={TrendingDown} color="#F59E0B" delay={0.05} />
        <KPICard title="MTBF" value="18.4" unit="days" sub="Mean time between failures"
          icon={Activity} color="#3B82F6" delay={0.1} />
        <KPICard title="AI Accuracy" value="94%" sub="Cross-validated against incidents"
          icon={Zap} color="#10B981" delay={0.15} />
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Downtime trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5 lg:col-span-2"
        >
          <h3 className="text-sm font-bold text-text-primary mb-1">Downtime & Cost Trend</h3>
          <p className="text-xs text-text-muted mb-4">Monthly downtime hours and maintenance cost</p>
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={MONTHLY_TREND}>
              <defs>
                <linearGradient id="downGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2A3A" />
              <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ ...CHART_STYLE, background: "#0C0F1A", border: "1px solid #1E2A3A" }} />
              <Area type="monotone" dataKey="downtime" stroke="#EF4444" strokeWidth={2} fill="url(#downGrad)" name="Downtime (hrs)" />
              <Line type="monotone" dataKey="incidents" stroke="#3B82F6" strokeWidth={2} dot={{ fill: "#3B82F6", r: 3 }} name="Incidents" yAxisId={0} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Reliability Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-text-primary mb-1">Reliability Scorecard</h3>
          <p className="text-xs text-text-muted mb-2">Performance across 6 dimensions</p>
          <ResponsiveContainer width="100%" height={210}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="#1E2A3A" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#475569", fontSize: 10 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#475569", fontSize: 9 }} />
              <Radar name="Score" dataKey="score" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.15} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Equipment downtime */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-text-primary mb-1">Downtime by Equipment</h3>
          <p className="text-xs text-text-muted mb-4">Total downtime hours per asset — 12 months</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={FAILURE_FREQ} layout="vertical" barSize={12}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E2A3A" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="equipment" type="category" tick={{ fill: "#94A3B8", fontSize: 10 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={{ ...CHART_STYLE, background: "#0C0F1A", border: "1px solid #1E2A3A" }} />
              <Bar dataKey="downtime" radius={[0, 4, 4, 0]}>
                {FAILURE_FREQ.map((entry, index) => (
                  <Cell key={index} fill={
                    entry.downtime > 40 ? "#EF4444" : entry.downtime > 20 ? "#F59E0B" : "#3B82F6"
                  } />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Failure causes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-card p-5"
        >
          <h3 className="text-sm font-bold text-text-primary mb-1">Root Cause Distribution</h3>
          <p className="text-xs text-text-muted mb-4">Failure categories across all incidents</p>
          <div className="space-y-3">
            {FAILURE_CAUSES.map((cause, i) => (
              <div key={cause.name}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: CAUSE_COLORS[i] }} />
                    <span className="text-xs text-text-secondary">{cause.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xs text-text-muted">{cause.count} events</span>
                    <span className="text-xs font-bold" style={{ color: CAUSE_COLORS[i] }}>{cause.pct}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cause.pct}%` }}
                    transition={{ duration: 0.8, delay: 0.3 + i * 0.05 }}
                    className="h-full rounded-full"
                    style={{ background: CAUSE_COLORS[i] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Summary insight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-5 border-primary/15"
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20
            flex items-center justify-center flex-shrink-0">
            <BarChart3 size={18} className="text-primary" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-text-primary mb-2">AI-Generated Insight</h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Analysis of 12-month operational data reveals that <strong className="text-text-primary">68% of unplanned downtime</strong> is
              attributable to preventive maintenance failures, primarily lubrication schedule non-compliance.
              Pump P-101 alone accounts for <strong className="text-text-primary">21% of total downtime hours</strong>.
              Implementing automated CMMS alerts and online vibration monitoring is estimated to
              reduce downtime by <strong className="text-success">35-40%</strong> and save approximately
              <strong className="text-success"> ₹3.2L annually</strong>.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
