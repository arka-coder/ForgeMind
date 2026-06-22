"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Sparkles, Zap, FileText, Shield, AlertTriangle, Plus, Search,
  ChevronDown, ChevronRight, Clock, CheckCircle2, BookOpen, Network,
  Info, ToggleLeft, ToggleRight, Timer, TrendingDown
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface AgentTrace {
  agent: string; color: string; icon: string;
  ms: number; confidence: number; status: "pending"|"running"|"done"|"skip";
  evidence?: { doc: string; page: number; excerpt: string }[];
}
interface Message {
  id: string; role: "user"|"assistant"; content: string;
  traces?: AgentTrace[];
  confidence?: number;
  latencyMs?: number;
}

/* ─── Constants ──────────────────────────────────────────────────────────── */
const AGENT_COLORS: Record<string, string> = {
  "Supervisor":           "#3B82F6",
  "Graph Agent":          "#06B6D4",
  "RAG Agent":            "#8B5CF6",
  "RCA Agent":            "#F43F5E",
  "Compliance Agent":     "#F59E0B",
  "Lessons Learned":      "#10B981",
  "Explainability Agent": "#A78BFA",
};
const AGENT_ICONS: Record<string, string> = {
  "Supervisor": "⚡", "Graph Agent": "🕸", "RAG Agent": "📚",
  "RCA Agent": "🔍", "Compliance Agent": "🛡", "Lessons Learned": "💡",
  "Explainability Agent": "✨",
};

const DEMO_TRACES: AgentTrace[] = [
  { agent: "Supervisor",        color: "#3B82F6", icon: "⚡", ms: 84,  confidence: 0,    status: "done" },
  { agent: "Graph Agent",       color: "#06B6D4", icon: "🕸", ms: 312, confidence: 0.21, status: "done",
    evidence: [{ doc: "Knowledge Graph — Neo4j", page: 0, excerpt: "Pump P-101 → HAS_FAILURE → Bearing Failure 2024-03-15 (severity: critical, downtime: 36 hrs)" }] },
  { agent: "RAG Agent",         color: "#8B5CF6", icon: "📚", ms: 478, confidence: 0.38, status: "done",
    evidence: [
      { doc: "Inspection_Report_IR-2024-089.pdf", page: 4, excerpt: "Bearing temperature recorded at 87°C, exceeding OEM limit of 75°C. Vibration: 8.2 mm/s RMS (threshold 4.5). Lubrication last performed 94 days ago." },
      { doc: "Pump_P101_OEM_Manual.pdf",          page: 12, excerpt: "Section 4.2: Lubrication interval must not exceed 30 days for high-speed rotating equipment in continuous-duty service above 40°C ambient." },
      { doc: "Vibration_Log_VL-2024-Q1.xlsx",     page: 1,  excerpt: "P-101 vibration trend: Jan 4.1 → Feb 5.8 → Mar 8.2 mm/s. Progressive escalation over 72 hours prior to failure." },
    ]},
  { agent: "RCA Agent",         color: "#F43F5E", icon: "🔍", ms: 521, confidence: 0.22, status: "done" },
  { agent: "Compliance Agent",  color: "#F59E0B", icon: "🛡", ms: 203, confidence: 0.09, status: "done" },
  { agent: "Lessons Learned",   color: "#10B981", icon: "💡", ms: 145, confidence: 0.04, status: "done" },
  { agent: "Explainability Agent", color: "#A78BFA", icon: "✨", ms: 89, confidence: 0, status: "done" },
];

const DEMO_ANSWER = `Based on analysis of **47 maintenance records, inspection reports, and OEM documentation**, Pump P-101 experienced a catastrophic bearing failure on March 15, 2024.

**Primary Root Cause:** Inadequate lubrication — vibration readings exceeded **8.2 mm/s RMS** (threshold: 4.5 mm/s) for 72 hours prior to failure. Lubrication schedule was last performed **94 days prior** (recommended: every 30 days).

**Contributing Factors:**
- Misalignment detected in January inspection (0.3 mm offset — limit: 0.05 mm)
- Operating at **112% rated capacity** since December 2023
- Seal wear observed in Inspection IR-2024-089, not actioned

**Corrective Actions:**
1. Replace SKF 6312-2RS1 bearing assembly (immediate)
2. Re-align pump-motor coupling to < 0.05 mm
3. Establish weekly lubrication schedule with CMMS alerts
4. Install online vibration sensor (ISO 10816-3)

**Confidence: 94%** — supported by 3 primary evidence sources.`;

const HISTORY = [
  { id: "h1", title: "Pump P-101 bearing failure analysis", time: "2h ago" },
  { id: "h2", title: "PESO compliance gap for PV-201",      time: "Yesterday" },
  { id: "h3", title: "Compressor C-301 vibration root cause", time: "3 days ago" },
  { id: "h4", title: "Lubrication schedule audit Q1 2024",  time: "1 week ago" },
];
const SUGGESTED = [
  "What caused Pump P-101 failure?",
  "What are the OISD-STD-105 compliance gaps?",
  "Show all critical equipment failures in 2024",
  "What preventive actions are pending for PV-201?",
];

/* ─── Markdown renderer ──────────────────────────────────────────────────── */
function RenderAnswer({ text }: { text: string }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed text-[#CBD5E1]">
      {text.split("\n").map((line, i) => {
        if (!line.trim()) return <div key={i} className="h-1" />;
        const html = line.replace(/\*\*(.+?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>');
        if (/^\d+\./.test(line)) return <p key={i} className="pl-4" dangerouslySetInnerHTML={{ __html: html }} />;
        if (line.startsWith("- ")) return <p key={i} className="pl-4 flex gap-2"><span className="text-blue-500 flex-shrink-0">·</span><span dangerouslySetInnerHTML={{ __html: html }} /></p>;
        return <p key={i} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </div>
  );
}

/* ─── P1: Agent Trace Panel ─────────────────────────────────────────────── */
function AgentTracePanel({ traces, totalMs }: { traces: AgentTrace[]; totalMs: number }) {
  const [open, setOpen] = useState(true);
  const [whyOpen, setWhyOpen] = useState(false);
  const totalConf = traces.reduce((s, t) => s + t.confidence, 0);

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      className="mt-4 rounded-2xl overflow-hidden"
      style={{ background: "rgba(10,31,53,0.6)", border: "1px solid rgba(255,255,255,0.06)" }}>
      {/* Header */}
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/2 transition-colors">
        <div className="flex -space-x-1.5">
          {traces.filter(t => t.confidence > 0).map(t => (
            <div key={t.agent} className="w-5 h-5 rounded-full border border-[#030712] flex items-center justify-center text-[9px]"
              style={{ background: t.color + "30", border: `1px solid ${t.color}50` }}>
              {t.icon}
            </div>
          ))}
        </div>
        <span className="text-xs font-semibold text-[#94A3B8]">Agent Trace</span>
        <span className="badge badge-info ml-0">{traces.length} agents</span>
        <div className="flex items-center gap-1 ml-auto">
          <Timer size={11} className="text-[#4A6080]" />
          <span className="font-mono text-[11px] text-[#4A6080]">{totalMs}ms total</span>
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown size={13} className="text-[#4A6080] ml-1" />
          </motion.div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            className="overflow-hidden" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
            <div className="p-4 space-y-2">
              {traces.map((t) => (
                <div key={t.agent} className="flex items-center gap-3">
                  {/* Agent pill */}
                  <div className="w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
                    style={{ background: `${t.color}15`, border: `1px solid ${t.color}25` }}>
                    {t.icon}
                  </div>
                  <span className="text-xs font-medium text-[#94A3B8] w-36 flex-shrink-0">{t.agent}</span>
                  {/* Confidence bar */}
                  <div className="flex-1 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                      <motion.div initial={{ width: 0 }}
                        animate={{ width: totalConf > 0 ? `${(t.confidence / totalConf) * 100}%` : "0%" }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="h-full rounded-full" style={{ background: t.color }} />
                    </div>
                    <span className="font-mono text-[10px] w-8 text-right flex-shrink-0"
                      style={{ color: t.confidence > 0 ? t.color : "#2D4A6B" }}>
                      {t.confidence > 0 ? `${Math.round(t.confidence / totalConf * 100)}%` : "—"}
                    </span>
                  </div>
                  {/* Timing */}
                  <div className="flex items-center gap-1 flex-shrink-0 w-14 justify-end">
                    <Clock size={9} className="text-[#4A6080]" />
                    <span className="font-mono text-[10px] text-[#4A6080]">{t.ms}ms</span>
                  </div>
                  <CheckCircle2 size={12} className="text-emerald-400/60 flex-shrink-0" />
                </div>
              ))}

              {/* Why button */}
              <button onClick={() => setWhyOpen(!whyOpen)}
                className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all"
                style={{
                  background: whyOpen ? "rgba(59,130,246,0.12)" : "rgba(59,130,246,0.06)",
                  border: "1px solid rgba(59,130,246,0.15)",
                  color: "#60A5FA",
                }}>
                <Info size={12} />
                {whyOpen ? "Hide evidence sources" : "Why this answer? — View top evidence"}
                <motion.div animate={{ rotate: whyOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={12} />
                </motion.div>
              </button>

              <AnimatePresence>
                {whyOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="space-y-2 pt-1">
                      {DEMO_TRACES.find(t => t.agent === "RAG Agent")?.evidence?.map((ev, i) => (
                        <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.08 }}
                          className="p-3 rounded-xl" style={{ background: "rgba(139,92,246,0.06)", border: "1px solid rgba(139,92,246,0.12)" }}>
                          <div className="flex items-center gap-2 mb-1.5">
                            <FileText size={11} className="text-violet-400 flex-shrink-0" />
                            <span className="text-[11px] font-semibold text-violet-300">{ev.doc}</span>
                            {ev.page > 0 && <span className="badge badge-violet ml-auto">p.{ev.page}</span>}
                          </div>
                          <p className="text-[11px] text-[#64748B] leading-relaxed italic">"{ev.excerpt}"</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── P6: Confidence Delta ("What if?") ─────────────────────────────────── */
function ConfidenceDelta({ baseConf }: { baseConf: number }) {
  const [removed, setRemoved] = useState<string[]>([]);

  const scenarios: { id: string; label: string; impact: number; reason: string }[] = [
    { id: "inspection", label: "Remove inspection docs",   impact: -23, reason: "Missing 2 key evidence sources (IR-2024-089, IR-2024-011)" },
    { id: "maintenance", label: "Add maintenance history", impact: +4,  reason: "Confirmed lubrication pattern across 3 additional events" },
    { id: "vibration",   label: "Remove vibration logs",   impact: -18, reason: "Loss of quantitative evidence for 8.2 mm/s threshold breach" },
  ];

  const adjusted = scenarios.reduce((acc, s) => removed.includes(s.id) ? acc + s.impact : acc, baseConf * 100);
  const delta = adjusted - baseConf * 100;
  const adjustedPct = Math.max(10, Math.min(99, Math.round(adjusted)));

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
      className="mt-3 rounded-2xl overflow-hidden"
      style={{ background: "rgba(10,31,53,0.5)", border: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <Sparkles size={12} className="text-violet-400" />
        <span className="text-xs font-semibold text-[#94A3B8]">What if? — Context sensitivity</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {scenarios.map(s => {
            const active = removed.includes(s.id);
            return (
              <button key={s.id} onClick={() => setRemoved(r => active ? r.filter(x => x !== s.id) : [...r, s.id])}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                style={{
                  background: active ? `${s.impact < 0 ? "rgba(244,63,94,0.12)" : "rgba(16,185,129,0.12)"}` : "rgba(255,255,255,0.04)",
                  border: `1px solid ${active ? (s.impact < 0 ? "rgba(244,63,94,0.25)" : "rgba(16,185,129,0.25)") : "rgba(255,255,255,0.08)"}`,
                  color: active ? (s.impact < 0 ? "#F87171" : "#34D399") : "#64748B",
                }}>
                {active ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                {s.label}
                <span className="font-mono font-bold">{s.impact > 0 ? "+" : ""}{s.impact}%</span>
              </button>
            );
          })}
        </div>

        {/* Confidence display */}
        <div className="flex items-center gap-4 p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
          <div className="text-center">
            <p className="font-mono text-2xl font-bold text-emerald-400">{Math.round(baseConf * 100)}%</p>
            <p className="text-[10px] text-[#4A6080]">original</p>
          </div>
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, #10B981, ${delta < 0 ? "#F43F5E" : "#10B981"})` }} />
            <span className={`font-mono text-xs font-bold ${delta < 0 ? "text-rose-400" : "text-emerald-400"}`}>
              {delta !== 0 ? (delta > 0 ? "+" : "") + Math.round(delta) + "%" : "no change"}
            </span>
            <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${delta < 0 ? "#F43F5E" : "#10B981"}, transparent)` }} />
          </div>
          <div className="text-center">
            <p className="font-mono text-2xl font-bold" style={{ color: delta < 0 ? "#F43F5E" : "#10B981" }}>{adjustedPct}%</p>
            <p className="text-[10px] text-[#4A6080]">adjusted</p>
          </div>
        </div>

        {removed.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex items-start gap-2 p-2.5 rounded-xl"
            style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.12)" }}>
            <TrendingDown size={12} className="text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-[#94A3B8]">
              {scenarios.filter(s => removed.includes(s.id)).map(s => s.reason).join(" · ")}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

/* ─── P4: Demo Mode Timer ────────────────────────────────────────────────── */
function LatencyTimer({ targetMs, running }: { targetMs: number; running: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    setElapsed(0);
    const start = Date.now();
    const id = setInterval(() => {
      const e = Date.now() - start;
      setElapsed(e);
      if (e >= targetMs) clearInterval(id);
    }, 10);
    return () => clearInterval(id);
  }, [running, targetMs]);
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl" style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.15)" }}>
      <motion.div animate={{ opacity: running && elapsed < targetMs ? [1, 0.3, 1] : 1 }}
        transition={{ duration: 0.5, repeat: running && elapsed < targetMs ? Infinity : 0 }}
        className="w-1.5 h-1.5 rounded-full" style={{ background: elapsed >= targetMs ? "#10B981" : "#3B82F6" }} />
      <span className="font-mono text-xs" style={{ color: elapsed >= targetMs ? "#10B981" : "#60A5FA" }}>
        {elapsed >= targetMs ? `${(targetMs / 1000).toFixed(2)}s ✓` : `${(elapsed / 1000).toFixed(2)}s…`}
      </span>
    </div>
  );
}

/* ─── Pipeline Vis ───────────────────────────────────────────────────────── */
function LivePipeline({ steps }: { steps: { agent: string; status: "pending"|"running"|"done" }[] }) {
  return (
    <div className="space-y-1.5">
      {steps.map(s => {
        const c = AGENT_COLORS[s.agent] ?? "#3B82F6";
        const icon = AGENT_ICONS[s.agent] ?? "⚡";
        return (
          <motion.div key={s.agent} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl"
            style={{ background: `${c}08`, border: `1px solid ${c}${s.status === "running" ? "40" : "18"}` }}>
            <span className="text-sm">{icon}</span>
            <span className="text-[11px] font-semibold flex-1" style={{ color: c }}>{s.agent}</span>
            {s.status === "done" && <CheckCircle2 size={11} style={{ color: c }} />}
            {s.status === "running" && (
              <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}
                className="w-8 h-1 rounded-full" style={{ background: `${c}50` }} />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function CopilotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pipelineSteps, setPipelineSteps] = useState<{ agent: string; status: "pending"|"running"|"done" }[]>([]);
  const [timerRunning, setTimerRunning] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, pipelineSteps]);

  const ask = useCallback(async (q: string) => {
    if (!q.trim() || loading) return;
    setMessages(prev => [...prev, { id: Date.now().toString(), role: "user", content: q }]);
    setInput("");
    setLoading(true);
    setTimerRunning(true);

    // Animate pipeline
    const agents = Object.keys(AGENT_COLORS);
    setPipelineSteps(agents.map(a => ({ agent: a, status: "pending" })));
    for (let i = 0; i < agents.length; i++) {
      setPipelineSteps(prev => prev.map((s, j) => j === i ? { ...s, status: "running" } : s));
      await new Promise(r => setTimeout(r, DEMO_TRACES[i]?.ms ?? 200));
      setPipelineSteps(prev => prev.map((s, j) => j === i ? { ...s, status: "done" } : s));
    }
    setPipelineSteps([]);

    // Stream answer
    const words = DEMO_ANSWER.split(" ");
    const id = (Date.now() + 1).toString();
    const totalMs = DEMO_TRACES.reduce((s, t) => s + t.ms, 0);
    setMessages(prev => [...prev, { id, role: "assistant", content: "", confidence: 0.94, latencyMs: totalMs }]);
    let built = "";
    for (const w of words) {
      built += (built ? " " : "") + w;
      setMessages(prev => prev.map(m => m.id === id ? { ...m, content: built } : m));
      await new Promise(r => setTimeout(r, 18));
    }
    // Attach traces after answer
    setMessages(prev => prev.map(m => m.id === id ? { ...m, traces: DEMO_TRACES } : m));
    setLoading(false);
    setTimerRunning(false);
  }, [loading]);

  const lastAssistant = messages.filter(m => m.role === "assistant").at(-1);

  return (
    <div className="h-screen flex overflow-hidden">
      {/* ── LEFT ──────────────────────────────────────────────────────────── */}
      <div className="w-60 flex-shrink-0 flex flex-col border-r border-white/5 overflow-hidden">
        <div className="p-3 border-b border-white/5">
          <button onClick={() => { setMessages([]); setPipelineSteps([]); setTimerRunning(false); }}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-white"
            style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.2)" }}>
            <Plus size={14} className="text-blue-400" /> New Query
          </button>
        </div>
        <div className="px-3 py-2">
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl" style={{ background: "rgba(255,255,255,0.04)" }}>
            <Search size={12} className="text-[#4A6080]" /><input placeholder="Search…" className="bg-transparent text-xs text-white placeholder:text-[#4A6080] outline-none flex-1" />
          </div>
        </div>
        <div className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          <p className="text-[10px] font-semibold text-[#4A6080] uppercase tracking-wider px-2 mb-2">Recent</p>
          {HISTORY.map(h => (
            <button key={h.id} onClick={() => ask(h.title)}
              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/4 transition-colors group">
              <p className="text-xs text-[#94A3B8] group-hover:text-white leading-snug line-clamp-2">{h.title}</p>
              <p className="text-[10px] text-[#4A6080] mt-0.5 flex items-center gap-1"><Clock size={9} />{h.time}</p>
            </button>
          ))}
        </div>
      </div>

      {/* ── MIDDLE ────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 py-3.5 border-b border-white/5 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(139,92,246,0.15)" }}>
            <Sparkles size={16} className="text-violet-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-white">Expert Copilot</p>
            <p className="text-[11px] text-[#4A6080]">7 AI Agents · Industrial Knowledge Intelligence</p>
          </div>
          {/* P4: Latency timer shown when querying */}
          {(timerRunning || lastAssistant?.latencyMs) && (
            <LatencyTimer targetMs={lastAssistant?.latencyMs ?? 2000} running={timerRunning} />
          )}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full" style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)" }}>
            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-[11px] text-emerald-400 font-medium">Gemini 2.5 Flash</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {messages.length === 0 && !loading && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center text-center h-full">
              <div className="w-16 h-16 rounded-3xl flex items-center justify-center mb-5 glow-blue"
                style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
                <Zap size={28} className="text-blue-400" />
              </div>
              <h2 className="font-display font-bold text-2xl text-white mb-2">Ask anything about your plant</h2>
              <p className="text-[#4A6080] text-sm mb-8 max-w-sm">Query across 1,247 documents, inspection records, OEM manuals, and regulatory standards.</p>
              <div className="grid grid-cols-2 gap-2 w-full max-w-xl">
                {SUGGESTED.map(s => (
                  <button key={s} onClick={() => ask(s)}
                    className="glass-sm px-4 py-3 text-left text-xs text-[#94A3B8] hover:text-white hover:border-blue-500/20 transition-all rounded-xl flex items-center justify-between group">
                    {s}<ChevronRight size={12} className="text-[#4A6080] group-hover:text-blue-400 ml-2 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {messages.map(m => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              {m.role === "user" ? (
                <div className="flex justify-end">
                  <div className="max-w-md px-4 py-3 rounded-2xl text-sm text-white"
                    style={{ background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.2)" }}>
                    {m.content}
                  </div>
                </div>
              ) : (
                <div className="max-w-full space-y-2">
                  <RenderAnswer text={m.content} />
                  {/* P1: Agent Trace */}
                  {m.traces && <AgentTracePanel traces={m.traces} totalMs={m.latencyMs ?? 1832} />}
                  {/* P6: What if? */}
                  {m.traces && m.confidence && <ConfidenceDelta baseConf={m.confidence} />}
                </div>
              )}
            </motion.div>
          ))}

          {/* Live pipeline during generation */}
          {loading && pipelineSteps.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-sm p-4 rounded-2xl">
              <p className="text-[11px] font-semibold text-[#4A6080] uppercase tracking-wider mb-3 flex items-center gap-2">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                  <Zap size={11} className="text-blue-400" />
                </motion.div>
                Agent Pipeline Executing…
              </p>
              <LivePipeline steps={pipelineSteps} />
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-white/5 flex-shrink-0">
          <div className="glass flex items-end gap-3 px-4 py-3 rounded-2xl focus-within:border-blue-500/25 transition-colors">
            <Sparkles size={18} className="text-blue-400 flex-shrink-0 mb-0.5" />
            <textarea rows={1} value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input); } }}
              placeholder="Ask about equipment failures, compliance gaps, maintenance records…"
              className="flex-1 bg-transparent text-sm text-white placeholder:text-[#4A6080] outline-none resize-none"
              style={{ maxHeight: 120 }} />
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => ask(input)} disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-30"
              style={{ background: input.trim() ? "linear-gradient(135deg,#3B82F6,#2563EB)" : "rgba(59,130,246,0.1)" }}>
              <Send size={15} className="text-white" />
            </motion.button>
          </div>
          <p className="text-center text-[10px] text-[#4A6080] mt-2">ForgeMind AI · 1,247 documents · Gemini 2.5 Flash · 7 agents</p>
        </div>
      </div>

      {/* ── RIGHT ─────────────────────────────────────────────────────────── */}
      <div className="w-68 flex-shrink-0 border-l border-white/5 flex flex-col overflow-y-auto p-4 space-y-4" style={{ width: 272 }}>
        <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider">Intelligence Panel</p>
        {lastAssistant ? (
          <>
            <div className="glass-sm p-4 rounded-2xl">
              <p className="text-[11px] font-semibold text-[#4A6080] uppercase tracking-wider mb-3">Confidence</p>
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.2)" }}>
                  <span className="font-mono font-bold text-emerald-400 text-xl">94%</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">High Confidence</p>
                  <p className="text-[11px] text-[#4A6080] mt-0.5">47 docs · 7 agents</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: "94%" }} transition={{ duration: 1 }} className="h-full bg-emerald-400 rounded-full" />
              </div>
            </div>
            <div className="glass-sm p-4 rounded-2xl">
              <p className="text-[11px] font-semibold text-[#4A6080] uppercase tracking-wider mb-3 flex items-center gap-1.5"><FileText size={11} /> Sources</p>
              {["Inspection_Report_IR-2024-089.pdf","Pump_P101_OEM_Manual.pdf","Vibration_Log_VL-2024-Q1.xlsx"].map(s => (
                <div key={s} className="flex items-center gap-2 p-2 mb-1.5 rounded-lg" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.1)" }}>
                  <FileText size={11} className="text-blue-400 flex-shrink-0" />
                  <span className="text-[10px] text-[#94A3B8] leading-snug truncate">{s}</span>
                </div>
              ))}
            </div>
            <div className="glass-sm p-4 rounded-2xl">
              <p className="text-[11px] font-semibold text-[#4A6080] uppercase tracking-wider mb-2 flex items-center gap-1.5"><Shield size={11} /> Regulations</p>
              <div className="flex flex-wrap gap-1.5">
                {["OISD-STD-105","IS 14846"].map(r => <span key={r} className="badge badge-warning">{r}</span>)}
              </div>
            </div>
            <div className="glass-sm p-4 rounded-2xl">
              <p className="text-[11px] font-semibold text-[#4A6080] uppercase tracking-wider mb-2 flex items-center gap-1.5"><AlertTriangle size={11} /> Related Incidents</p>
              {["Bearing Failure 2022-09","Seal Leak 2023-06"].map(i => (
                <div key={i} className="flex items-center gap-2 p-2 mb-1.5 rounded-lg" style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.1)" }}>
                  <AlertTriangle size={11} className="text-rose-400 flex-shrink-0" />
                  <span className="text-[10px] text-[#94A3B8]">{i}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <Network size={28} className="text-[#2D4A6B] mb-3" />
            <p className="text-xs text-[#4A6080]">Ask a question to see<br />evidence and sources</p>
          </div>
        )}
      </div>
    </div>
  );
}
