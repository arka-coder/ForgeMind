"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight, Zap, Network, Shield, BookOpen, FileText, BarChart3,
  MessageSquare, ChevronRight, Sparkles, Activity, AlertTriangle
} from "lucide-react";

/* ─── Particle Canvas ─────────────────────────────────────────────────────── */
function ParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 1.5 + 0.3,
      opacity: Math.random() * 0.4 + 0.1,
    }));
    const onResize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener("resize", onResize);
    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59,130,246,${p.opacity})`;
        ctx.fill();
      });
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 100) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(59,130,246,${0.08 * (1 - d / 100)})`;
          ctx.lineWidth = 0.5; ctx.stroke();
        }
      }));
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

/* ─── Animated Counter ────────────────────────────────────────────────────── */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const dur = 1800, step = 16, ticks = dur / step;
    let tick = 0;
    const id = setInterval(() => {
      tick++;
      setVal(Math.round(to * (tick / ticks)));
      if (tick >= ticks) clearInterval(id);
    }, step);
    return () => clearInterval(id);
  }, [to]);
  return <>{val}{suffix}</>;
}

/* ─── Agent Orb ─────────────────────────────────────────────────────────── */
const AGENTS = [
  { label: "Graph Agent",        color: "#06B6D4", angle: -90 },
  { label: "RAG Agent",          color: "#3B82F6", angle: -30 },
  { label: "RCA Agent",          color: "#8B5CF6", angle: 30  },
  { label: "Compliance",         color: "#F59E0B", angle: 90  },
  { label: "Lessons Learned",    color: "#10B981", angle: 150 },
  { label: "Explainability",     color: "#F43F5E", angle: 210 },
];

function AgentOrb() {
  const [active, setActive] = useState(-1);
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => { setActive(i % 6); i++; }, 900);
    return () => clearInterval(id);
  }, []);
  const R = 140;
  return (
    <div className="relative w-[360px] h-[360px] mx-auto">
      {/* Glow rings */}
      {[1,2,3].map(n => (
        <div key={n} className="absolute rounded-full border border-blue-500/10"
          style={{ inset: n * 28, animation: `float ${4 + n}s ease-in-out infinite` }} />
      ))}
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
      {/* Center supervisor */}
      <motion.div
        animate={{ scale: [1, 1.05, 1], boxShadow: ["0 0 30px rgba(59,130,246,0.3)","0 0 60px rgba(59,130,246,0.5)","0 0 30px rgba(59,130,246,0.3)"] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full
          bg-gradient-to-br from-blue-500 to-cyan-400 flex flex-col items-center justify-center z-10"
      >
        <Zap size={22} className="text-white" />
        <span className="text-2xs font-bold text-white/80 mt-0.5">Supervisor</span>
      </motion.div>
      {/* Agents */}
      {AGENTS.map((ag, i) => {
        const rad = (ag.angle * Math.PI) / 180;
        const x = Math.cos(rad) * R + 180;
        const y = Math.sin(rad) * R + 180;
        const isActive = active === i;
        return (
          <div key={ag.label} style={{ position: "absolute", left: x - 32, top: y - 32 }}>
            {/* Connection line */}
            <svg className="absolute pointer-events-none" style={{ width: 360, height: 360, left: -(x-32), top: -(y-32) }}>
              <motion.line
                x1={180} y1={180} x2={x} y2={y}
                stroke={ag.color}
                strokeWidth={isActive ? 2 : 0.5}
                strokeOpacity={isActive ? 0.8 : 0.2}
                strokeDasharray={isActive ? "0" : "4 4"}
                animate={{ strokeOpacity: isActive ? [0.4, 0.9, 0.4] : 0.15 }}
                transition={{ duration: 0.6, repeat: isActive ? Infinity : 0 }}
              />
            </svg>
            <motion.div
              animate={{ scale: isActive ? 1.18 : 1, boxShadow: isActive ? `0 0 25px ${ag.color}65, 0 0 50px ${ag.color}20` : "none" }}
              transition={{ duration: 0.3 }}
              className="w-16 h-16 rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors"
              style={{ background: `${ag.color}15`, border: `1px solid ${ag.color}30` }}
            >
              <Activity size={16} style={{ color: ag.color }} />
              <span className="text-2xs font-semibold mt-0.5" style={{ color: ag.color, fontSize: "0.55rem" }}>
                {ag.label.split(" ")[0]}
              </span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Pillar Cards ────────────────────────────────────────────────────────── */
const PILLARS = [
  { icon: MessageSquare, title: "Expert Copilot",        desc: "Perplexity-style industrial AI with streaming answers, source citations, and agent traces.", color: "#3B82F6", href: "/copilot",       span: "col-span-2 row-span-2" },
  { icon: Network,       title: "Knowledge Graph",       desc: "Interactive Neo4j graph visualizing equipment, failures, regulations, and corrective actions.", color: "#06B6D4", href: "/knowledge-graph", span: "col-span-2" },
  { icon: AlertTriangle, title: "Root Cause Analysis",   desc: "5-Why chain, fishbone diagram, and FMEA-powered failure investigation.", color: "#8B5CF6", href: "/rca",           span: "col-span-2" },
  { icon: Shield,        title: "Compliance Intelligence", desc: "Real-time regulatory gap detection across OISD, Factory Act, PESO.", color: "#F59E0B", href: "/compliance",     span: "col-span-2" },
  { icon: BookOpen,      title: "Lessons Learned",        desc: "Institutional memory surfaced automatically from past incidents.", color: "#10B981", href: "/lessons-learned", span: "col-span-2" },
  { icon: FileText,      title: "Document Intelligence",  desc: "OCR, semantic chunking, and hybrid retrieval across all industrial documents.", color: "#F43F5E", href: "/documents",      span: "col-span-2 row-span-2" },
];

/* ─── Pipeline Step ───────────────────────────────────────────────────────── */
const PIPELINE = [
  { label: "Documents",     sub: "PDFs, SOPs, P&IDs, Emails" },
  { label: "OCR + Chunking", sub: "PyMuPDF · Semantic splits" },
  { label: "Vector Store",   sub: "ChromaDB · Hybrid Search" },
  { label: "Knowledge Graph", sub: "Neo4j · Entity Extraction" },
  { label: "Supervisor Agent", sub: "Routing · Orchestration" },
  { label: "RAG Agent",      sub: "Context Retrieval · Rerank" },
  { label: "RCA Agent",      sub: "5-Why · Fishbone · FMEA" },
  { label: "Compliance Agent", sub: "OISD · Factory Act · PESO" },
  { label: "Explainability", sub: "Confidence · Evidence · Citations" },
];

/* ─── Main Page ──────────────────────────────────────────────────────────── */
const PLACEHOLDERS = [
  "What caused Pump P-101 failure?",
  "Find SOPs for compressor startup",
  "Check OISD compliance for storage tanks",
  "Analyze maintenance of HX-202",
  "Show lessons learned from past incidents",
];

export default function LandingPage() {
  const [query, setQuery] = useState("");
  const [phIndex, setPhIndex] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  useEffect(() => {
    const id = setInterval(() => setPhIndex(i => (i + 1) % PLACEHOLDERS.length), 2800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="noise forge-bg min-h-screen overflow-x-hidden">
      {/* ── NAV ────────────────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-8 py-4 nav-gradient-border"
        style={{ background: "rgba(3,7,18,0.65)", backdropFilter: "blur(24px) saturate(1.4)", WebkitBackdropFilter: "blur(24px) saturate(1.4)" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center logo-glow">
            <Zap size={15} className="text-white" />
          </div>
          <span className="font-display font-bold text-base text-white">ForgeMind<span className="text-blue-400"> AI</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
              className="btn-primary btn-glow flex items-center gap-2 py-2.5 px-5 text-sm" suppressHydrationWarning>
              Launch Platform <ArrowRight size={14} />
            </motion.button>
          </Link>
        </div>
      </motion.nav>

      {/* ── SECTION 1: HERO ───────────────────────────────────────────────── */}
      <motion.section ref={heroRef} style={{ y: heroY, opacity: heroOpacity }}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20">
        <ParticleField />
        <div className="grid-bg absolute inset-0 opacity-40 pointer-events-none" />

        {/* Aurora Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="aurora-orb aurora-orb-1" style={{ top: "10%", left: "15%" }} />
          <div className="aurora-orb aurora-orb-2" style={{ top: "30%", right: "10%" }} />
          <div className="aurora-orb aurora-orb-3" style={{ bottom: "20%", left: "40%" }} />
        </div>

        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
          className="badge badge-premium mb-8 text-xs px-5 py-2 z-10">
          <Sparkles size={12} /> Industrial Intelligence
        </motion.div>

        {/* Hero title */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.8 }}
          className="font-display font-bold text-6xl md:text-7xl lg:text-8xl leading-none tracking-tight mb-6 max-w-5xl z-10 title-glow">
          <span className="text-white">THE OPERATING</span>{" "}
          <span className="gradient-text-premium">BRAIN</span>
          <br />
          <span className="text-white/80 text-5xl md:text-6xl">FOR INDUSTRIAL KNOWLEDGE</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="text-lg md:text-xl text-text-secondary max-w-2xl mb-10 leading-relaxed z-10">
          Transform scattered PDFs, SOPs, inspection reports, OEM manuals and work orders
          into <span className="text-blue-400 font-medium">explainable industrial intelligence</span>.
        </motion.p>

        {/* Search bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}
          className="w-full max-w-2xl mb-10 z-10">
          <div className="glass-premium search-premium flex items-center gap-3 px-6 py-4 rounded-2xl group transition-all duration-300">
            <Sparkles size={18} className="text-blue-400 flex-shrink-0" />
            <div className="relative flex-1">
              {!query && (
                <AnimatePresence mode="wait">
                  <motion.span key={phIndex}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="absolute left-0 text-text-muted text-base pointer-events-none truncate w-full">
                    {PLACEHOLDERS[phIndex]}
                  </motion.span>
                </AnimatePresence>
              )}
              <input type="text" value={query}
                onChange={e => setQuery(e.target.value)}
                className="w-full bg-transparent text-white placeholder:text-transparent text-base outline-none" />
            </div>
            <Link href={`/copilot?q=${encodeURIComponent(query)}`}>
              <motion.button whileHover={{ scale: 1.08, rotate: 5 }} whileTap={{ scale: 0.92 }}
                className="bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-xl p-2.5 text-blue-400 transition-all duration-200 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]" suppressHydrationWarning>
                <ArrowRight size={16} />
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
          className="flex items-center gap-4 mb-20 z-10">
          <Link href="/dashboard">
            <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
              className="btn-primary btn-glow flex items-center gap-2 text-base py-3.5 px-8" suppressHydrationWarning>
              <Zap size={16} /> Launch Platform
            </motion.button>
          </Link>
          <Link href="#how-it-works">
            <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.98 }}
              className="btn-ghost flex items-center gap-2 text-base py-3.5 px-8" suppressHydrationWarning>
              How It Works <ChevronRight size={16} />
            </motion.button>
          </Link>
        </motion.div>

        {/* Floating Metrics */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 w-full max-w-3xl z-10 mb-8">
          {[
            { value: 94, suffix: "%", label: "AI Accuracy" },
            { value: 2,  suffix: "s", label: "Query Time" },
            { value: 7,  suffix: "",  label: "AI Agents" },
            { value: 1200, suffix: "+", label: "Documents" },
          ].map((m, i) => (
            <motion.div key={m.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + i * 0.1 }}
              className="metric-card p-4 md:p-5 text-center float-slow"
              style={{ animationDelay: `${i * 0.5}s` }}>
              <p className="font-mono text-2xl md:text-3xl font-bold gradient-text-blue">
                <Counter to={m.value} suffix={m.suffix} />
              </p>
              <p className="text-xs text-text-muted mt-1.5">{m.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll hint */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          className="absolute bottom-8 flex flex-col items-center gap-2 z-10">
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-px h-12 bg-gradient-to-b from-blue-500/60 to-transparent" />
        </motion.div>
      </motion.section>

      {/* ── SECTION DIVIDER ────────────────────────────────────────────────── */}
      <div className="section-divider" />

      {/* ── SECTION 2: HOW IT WORKS ────────────────────────────────────────── */}
      <section id="how-it-works" className="relative py-24 px-6">
        <div className="section-atmosphere sa-arch" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-20">
            <p className="badge badge-info mb-4">Architecture</p>
            <h2 className="font-display font-bold text-5xl md:text-6xl gradient-text-premium mb-4">How ForgeMind Thinks</h2>
            <p className="text-text-secondary text-lg">From raw documents to explainable intelligence in under 2 seconds</p>
          </motion.div>

          <div className="flex flex-col items-center gap-0">
            {PIPELINE.map((step, i) => (
              <motion.div key={step.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="flex flex-col items-center w-full max-w-lg">
                <div className="glass-card p-5 w-full text-center hover:border-blue-500/20 transition-all group relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="step-number">{String(i + 1).padStart(2, "0")}</span>
                  <p className="font-display font-semibold text-white group-hover:text-blue-300 transition-colors">{step.label}</p>
                  <p className="text-xs text-text-muted mt-0.5">{step.sub}</p>
                </div>
                {i < PIPELINE.length - 1 && (
                  <motion.div className="step-connector" style={{ animationDelay: `${i * 0.15}s` }}>
                    <motion.div className="step-connector-dot"
                      animate={{ top: ["-10%", "110%"] }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15, ease: "linear" }} />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION DIVIDER ────────────────────────────────────────────────── */}
      <div className="section-divider" />

      {/* ── SECTION 3: SIX PILLARS ─────────────────────────────────────────── */}
      <section className="relative py-32 px-6">
        <div className="section-atmosphere sa-pillars" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <p className="badge badge-info mb-4">Capabilities</p>
            <h2 className="font-display font-bold text-5xl md:text-6xl text-white mb-4">Six Pillars of Intelligence</h2>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-fr" style={{ minHeight: 480 }}>
            {PILLARS.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div key={p.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className={`glass-card pillar-glow p-7 flex flex-col justify-between group cursor-pointer ${p.span}`}
                  style={{ borderColor: `${p.color}10` }}
                  whileHover={{ borderColor: `${p.color}35`, boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 50px ${p.color}18, 0 0 100px ${p.color}08` }}>
                  <Link href={p.href} className="flex flex-col h-full">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg"
                      style={{ background: `${p.color}15`, border: `1px solid ${p.color}25`, boxShadow: `0 0 0 0 ${p.color}00`, ["--tw-shadow-color" as string]: `${p.color}30` }}>
                      <Icon size={22} style={{ color: p.color }} />
                    </div>
                    <h3 className="font-display font-bold text-lg text-white mb-2 group-hover:text-blue-200 transition-colors">{p.title}</h3>
                    <p className="text-text-secondary text-sm leading-relaxed flex-1">{p.desc}</p>
                    <div className="flex items-center gap-1.5 mt-4 text-xs font-medium transition-all duration-300 group-hover:gap-2.5" style={{ color: p.color }}>
                      Explore <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── SECTION DIVIDER ────────────────────────────────────────────────── */}
      <div className="section-divider" />

      {/* ── SECTION 4: AGENT ORCHESTRATION ────────────────────────────────── */}
      <section className="relative py-24 px-6">
        <div className="section-atmosphere sa-agent" />
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <p className="badge badge-violet mb-6">Live AI Orchestration</p>
            <h2 className="font-display font-bold text-4xl md:text-5xl text-white mb-6 leading-tight">
              Seven agents.<br /><span className="gradient-text-premium">One answer.</span>
            </h2>
            <p className="text-text-secondary text-lg leading-relaxed mb-8">
              When you ask a question, the Supervisor Agent routes your query through a pipeline of specialist agents — 
              each contributing evidence, context, regulatory checks, and confidence scores.
            </p>
            <div className="space-y-3.5">
              {["Semantic + keyword hybrid retrieval", "Neo4j knowledge graph traversal", "5-Why root cause chain", "Regulatory gap cross-reference", "Confidence-scored explainability"].map((f, i) => (
                <motion.div key={f} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-3">
                  <div className="feature-dot" />
                  <span className="text-text-secondary text-sm">{f}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
            <AgentOrb />
          </motion.div>
        </div>
      </section>

      {/* ── SECTION DIVIDER ────────────────────────────────────────────────── */}
      <div className="section-divider" />

      {/* ── SECTION 5: DEMO SCREENSHOTS ────────────────────────────────────── */}
      <DemoCarousel />

      {/* ── SECTION 6: CTA ─────────────────────────────────────────────────── */}
      <section className="relative py-32 px-6">
        <div className="section-atmosphere sa-cta" />
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="glass-premium p-10 md:p-14 gradient-border-animated cta-aurora cta-depth relative">
            <div className="relative z-10">
              <motion.div animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
                <Sparkles size={36} className="text-blue-400 mx-auto mb-6" />
              </motion.div>
              <h2 className="font-display font-bold text-5xl text-white mb-4 leading-tight title-glow">
                Ready to transform<br /><span className="gradient-text-premium">industrial knowledge?</span>
              </h2>
              <p className="text-text-secondary mb-10 text-lg">
                Join the next generation of industrial intelligence.
              </p>
              <Link href="/dashboard">
                <motion.button whileHover={{ scale: 1.04, y: -3 }} whileTap={{ scale: 0.96 }}
                  className="btn-primary btn-glow flex items-center gap-2 mx-auto text-base py-4 px-10" suppressHydrationWarning>
                  <Zap size={18} /> Launch ForgeMind AI <ArrowRight size={16} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

/* ─── Demo Carousel ──────────────────────────────────────────────────────── */
const DEMO_SLIDES = [
  { title: "Expert Copilot", sub: "Perplexity-style multi-agent answer streaming", icon: MessageSquare, color: "#3B82F6" },
  { title: "Knowledge Graph", sub: "Interactive Neo4j visualization with 20+ nodes", icon: Network,        color: "#06B6D4" },
  { title: "Root Cause Analysis", sub: "5-Why chain + fishbone + corrective actions", icon: AlertTriangle, color: "#8B5CF6" },
  { title: "Compliance Intelligence", sub: "OISD, Factory Act, PESO gap analysis", icon: Shield,          color: "#F59E0B" },
  { title: "Analytics Dashboard", sub: "KPI tracking + equipment health + risk gauge", icon: BarChart3,    color: "#10B981" },
];

function DemoCarousel() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setActive(a => (a + 1) % DEMO_SLIDES.length), 3500);
    return () => clearInterval(id);
  }, []);
  const slide = DEMO_SLIDES[active];
  const Icon = slide.icon;
  return (
    <section className="relative py-32 px-6 overflow-hidden">
      <div className="section-atmosphere sa-demo" />
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div key={slide.color}
          animate={{ background: `radial-gradient(circle at 80% 20%, ${slide.color}18 0%, transparent 70%)` }}
          transition={{ duration: 1 }}
          className="absolute rounded-full"
          style={{ top: "20%", right: "5%", width: 400, height: 400, filter: "blur(80px)" }} />
      </div>
      <div className="max-w-5xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-12">
          <p className="badge badge-info mb-4">Platform Preview</p>
          <h2 className="font-display font-bold text-5xl text-white">See it in action</h2>
        </motion.div>
        <div className="glass-premium carousel-glow p-8 min-h-80 flex flex-col items-center justify-center relative overflow-hidden" style={{ borderRadius: 24 }}>
          <AnimatePresence mode="wait">
            <motion.div key={active}
              initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.96 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center text-center">
              <motion.div
                animate={{ boxShadow: [`0 0 0 0 ${slide.color}00`, `0 0 30px ${slide.color}25`, `0 0 0 0 ${slide.color}00`] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-20 h-20 rounded-3xl flex items-center justify-center mb-6"
                style={{ background: `${slide.color}15`, border: `1px solid ${slide.color}30` }}>
                <Icon size={36} style={{ color: slide.color }} />
              </motion.div>
              <h3 className="font-display font-bold text-3xl text-white mb-2">{slide.title}</h3>
              <p className="text-text-secondary text-lg">{slide.sub}</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex gap-3 mt-8">
            {DEMO_SLIDES.map((_, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`rounded-full transition-all duration-300 ${i === active ? 'dot-active' : ''}`}
                style={{
                  background: i === active ? "#3B82F6" : "rgba(59,130,246,0.2)",
                  width: i === active ? 28 : 8,
                  height: 8,
                }} suppressHydrationWarning />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
