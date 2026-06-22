"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Search, Tag, ArrowRight, Calendar, AlertTriangle, ChevronDown, Lightbulb, TrendingUp } from "lucide-react";

const LESSONS = [
  {
    id: "LL-2024-01", title: "Pump P-101 Bearing Failure — Lubrication Breakdown",
    date: "2024-03-15", equipment: "Pump P-101", severity: "High", impact: "$45,000 downtime · 36 hrs",
    similarity: 94,
    key_lesson: "Lubrication schedule adherence is critical for rotating equipment. Automated CMMS alerts prevent human oversight failures.",
    root_cause: "Lubrication interval exceeded by 64 days due to missing automated reminders in CMMS. Bearing creep and misalignment followed.",
    preventive_actions: [
      "Implement CMMS auto-alerts 5 days before lubrication is due",
      "Install online vibration sensors on all critical pumps",
      "Configure SCADA alarm at 6 mm/s vibration (warning) and 8 mm/s (shutdown)",
    ],
    references: ["OISD-STD-105 §4.2.1", "IS 14846:2000"],
    tags: ["Rotating Equipment", "Lubrication", "CMMS", "Vibration"],
  },
  {
    id: "LL-2023-14", title: "Relief Valve PV-201 — Calibration Certificate Lapse",
    date: "2023-11-02", equipment: "Pressure Vessel PV-201", severity: "Medium", impact: "Environmental release · 2 hrs downtime",
    similarity: 81,
    key_lesson: "Statutory inspection certificates must be tracked 30 days ahead of expiry. No certificate = no operation.",
    root_cause: "Relief valve calibration expired without automated renewal reminder. Valve failed to seat, causing minor release.",
    preventive_actions: [
      "Audit all statutory inspection and calibration due dates",
      "SOP update: 30-day advance renewal mandatory",
      "Digital certificate tracking in asset management system",
    ],
    references: ["PESO Act", "Factory Act §31"],
    tags: ["Static Equipment", "Calibration", "PESO", "Compliance"],
  },
  {
    id: "LL-2023-09", title: "Compressor C-302 — High Temperature Trip (Summer Peak)",
    date: "2023-08-14", equipment: "Compressor C-302", severity: "Critical", impact: "$120,000 loss · Full process unit shutdown",
    similarity: 76,
    key_lesson: "Heat exchanger fouling predictably increases during Indian summer peaks (May–July). Preventive cleaning must precede this period.",
    root_cause: "Fouling in cooling water heat exchanger reduced flow below critical threshold. No low-flow alarm was configured.",
    preventive_actions: [
      "Annual heat exchanger cleaning prior to summer (April deadline)",
      "Install low-flow alarm on cooling water return line",
      "Add temperature trend monitoring to predictive maintenance dashboard",
    ],
    references: ["OISD-GDN-192", "OEM Compressor Manual §6.4"],
    tags: ["Rotating Equipment", "Cooling", "Predictive Maintenance"],
  },
];

const sevConfig: Record<string, { badge: string; color: string }> = {
  Critical: { badge: "badge-critical", color: "#F43F5E" },
  High:     { badge: "badge-danger",   color: "#EF4444" },
  Medium:   { badge: "badge-warning",  color: "#F59E0B" },
  Low:      { badge: "badge-info",     color: "#3B82F6" },
};

function LessonCard({ lesson }: { lesson: typeof LESSONS[0] }) {
  const [open, setOpen] = useState(false);
  const s = sevConfig[lesson.severity] ?? sevConfig.Low;

  return (
    <motion.div layout className="glass-card rounded-2xl overflow-hidden hover:border-blue-500/15 transition-all">
      <div className="p-6 cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="flex items-start gap-4">
          {/* Severity indicator */}
          <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ background: s.color }} />

          <div className="flex-1 min-w-0">
            {/* Meta row */}
            <div className="flex items-center gap-3 flex-wrap mb-3">
              <span className="font-mono text-[10px] text-[#4A6080] bg-white/4 px-2 py-0.5 rounded-lg">{lesson.id}</span>
              <span className={`badge ${s.badge}`}>{lesson.severity}</span>
              <span className="text-[11px] text-[#4A6080] flex items-center gap-1 ml-auto">
                <Calendar size={11} />{lesson.date}
              </span>
            </div>

            <h3 className="font-display font-bold text-lg text-white mb-1 leading-snug">{lesson.title}</h3>
            <p className="text-sm text-[#64748B] mb-3 line-clamp-2">{lesson.key_lesson}</p>

            {/* Impact + similarity */}
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-1.5">
                <TrendingUp size={12} className="text-rose-400" />
                <span className="text-xs text-[#94A3B8]">{lesson.impact}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.05)" }}>
                  <div className="h-full rounded-full bg-blue-400" style={{ width: `${lesson.similarity}%` }} />
                </div>
                <span className="font-mono text-xs text-blue-400">{lesson.similarity}% match</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {lesson.tags.map(t => (
                <span key={t} className="badge badge-neutral flex items-center gap-1">
                  <Tag size={9} />{t}
                </span>
              ))}
            </div>
          </div>

          <motion.div animate={{ rotate: open ? 180 : 0 }} className="flex-shrink-0 mt-1">
            <ChevronDown size={16} className="text-[#4A6080]" />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-6 pb-6 space-y-4" style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <div className="grid md:grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-2xl" style={{ background: "rgba(244,63,94,0.06)", border: "1px solid rgba(244,63,94,0.1)" }}>
                  <p className="text-[11px] font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle size={11} /> Root Cause
                  </p>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{lesson.root_cause}</p>
                </div>
                <div className="p-4 rounded-2xl" style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.1)" }}>
                  <p className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Lightbulb size={11} /> Key Lesson
                  </p>
                  <p className="text-sm text-[#94A3B8] leading-relaxed">{lesson.key_lesson}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl" style={{ background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.1)" }}>
                <p className="text-[11px] font-bold text-blue-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <ArrowRight size={11} /> Preventive Actions
                </p>
                <div className="space-y-2">
                  {lesson.preventive_actions.map((a, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-blue-500/70 flex-shrink-0 w-4">{i+1}.</span>
                      <span className="text-xs text-[#94A3B8]">{a}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] text-[#4A6080]">Industry References:</span>
                {lesson.references.map(r => <span key={r} className="badge badge-warning">{r}</span>)}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function LessonsLearnedPage() {
  const [search, setSearch] = useState("");
  const filtered = LESSONS.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.tags.some(t => t.toLowerCase().includes(search.toLowerCase())) ||
    l.key_lesson.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1200px] mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-3xl text-white">Lessons Learned</h1>
          <p className="text-sm text-[#4A6080] mt-0.5">Historical incident intelligence · AI-surfaced knowledge</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="badge badge-violet">{LESSONS.length} incidents</span>
        </div>
      </motion.div>

      {/* Search */}
      <div className="glass flex items-center gap-3 px-4 py-3 rounded-2xl border-white/06 focus-within:border-blue-500/25 transition-colors">
        <Search size={16} className="text-[#4A6080]" />
        <input type="text" placeholder="Search by title, tag, or lesson content…" value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm text-white placeholder:text-[#4A6080] outline-none" />
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {filtered.map((lesson, i) => (
          <motion.div key={lesson.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}>
            <LessonCard lesson={lesson} />
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-20">
            <BookOpen size={32} className="text-[#2D4A6B] mx-auto mb-3" />
            <p className="text-[#4A6080]">No lessons matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
