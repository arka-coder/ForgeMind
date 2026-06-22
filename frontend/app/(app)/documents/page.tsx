"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, FileText, Search, Tag, CheckCircle2, Clock,
  Loader2, Eye, Trash2, FilePlus, Filter, Network,
  Sparkles, ChevronRight, X
} from "lucide-react";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface DocFile {
  id: string; name: string; type: string; size: string;
  status: "processing"|"chunking"|"embedding"|"graphing"|"indexed"|"pending";
  date: string; chunks: number; tags: string[]; preview: string;
  entities?: string[];
}

type ProcessingStage = "chunking"|"embedding"|"graphing"|"done";

/* ─── Data ───────────────────────────────────────────────────────────────── */
const INITIAL_DOCS: DocFile[] = [
  { id:"d1", name:"Pump_P101_OEM_Manual.pdf",          type:"PDF",   size:"4.2 MB",  status:"indexed",  date:"2024-03-10", chunks:142, tags:["OEM","Pump","P-101"],        preview:"SKF bearing assembly instructions, vibration tolerance limits, lubrication intervals per §4.2…", entities:["Pump P-101","SKF Bearing","OISD-STD-105"] },
  { id:"d2", name:"Inspection_Report_IR-2024-089.pdf",  type:"PDF",   size:"1.8 MB",  status:"indexed",  date:"2024-03-10", chunks:48,  tags:["Inspection","P-101","Critical"], preview:"Bearing temperature 87°C (limit 75°C). Vibration 8.2 mm/s RMS (threshold 4.5). Lubrication 94 days overdue…", entities:["Pump P-101","Bearing Failure","Vibration Anomaly"] },
  { id:"d3", name:"OISD_STD_105_Rotating_Eqpt.pdf",    type:"PDF",   size:"12.4 MB", status:"indexed",  date:"2024-02-15", chunks:320, tags:["Regulation","OISD","Rotating"], preview:"Section 4.2.1: Lubrication requirements for rotating equipment — interval must not exceed 30 days…", entities:["OISD-STD-105","Rotating Equipment","Lubrication"] },
  { id:"d4", name:"Maintenance_WO_MW-2024-007.xlsx",    type:"Excel", size:"0.9 MB",  status:"indexed",  date:"2024-03-01", chunks:24,  tags:["Maintenance","WorkOrder"],     preview:"Work order for P-101 bearing replacement. Priority: Critical. Estimated duration: 8 hours…", entities:["Pump P-101","Bearing Assembly","Maintenance Team"] },
  { id:"d5", name:"PV201_Pressure_Vessel_Inspection.pdf", type:"PDF", size:"3.1 MB",  status:"indexed",  date:"2022-11-20", chunks:89,  tags:["PESO","PV-201","Overdue"],    preview:"Statutory inspection per PESO Act. Last inspection: November 2022. Next due: November 2023 (OVERDUE)…", entities:["PV-201","PESO","Relief Valve"] },
];

const TYPE_CONFIG: Record<string,{color:string; bg:string}> = {
  PDF:   { color:"#F43F5E", bg:"rgba(244,63,94,0.12)"  },
  Excel: { color:"#10B981", bg:"rgba(16,185,129,0.12)" },
  Word:  { color:"#3B82F6", bg:"rgba(59,130,246,0.12)" },
};
const STATUS_CONFIG = {
  indexed:    { label:"Indexed",    badge:"badge-success", icon:CheckCircle2 },
  processing: { label:"Processing", badge:"badge-warning", icon:Loader2 },
  chunking:   { label:"Chunking…",  badge:"badge-warning", icon:Loader2 },
  embedding:  { label:"Embedding…", badge:"badge-warning", icon:Loader2 },
  graphing:   { label:"Graph extract…", badge:"badge-violet", icon:Network },
  pending:    { label:"Pending",    badge:"badge-neutral", icon:Clock },
};

/* ─── P2: Processing Progress Overlay ───────────────────────────────────── */
const PROCESSING_STAGES: { stage: ProcessingStage; label: string; sub: string; icon: any; color: string }[] = [
  { stage:"chunking",  label:"Chunking",         sub:"Splitting into semantic segments",       icon:FileText, color:"#3B82F6" },
  { stage:"embedding", label:"Embedding",         sub:"Generating vector representations",      icon:Sparkles, color:"#8B5CF6" },
  { stage:"graphing",  label:"Graph Extraction",  sub:"Identifying entities & relationships",   icon:Network,  color:"#06B6D4" },
  { stage:"done",      label:"Indexed",           sub:"Added to knowledge base",                icon:CheckCircle2, color:"#10B981" },
];

function ProcessingOverlay({ doc, onClose }: { doc: DocFile; onClose: () => void }) {
  const [stage, setStage] = useState<ProcessingStage>("chunking");
  const [entities, setEntities] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  useCallback(() => {}, [])// mount effect
  useState(() => {
    (async () => {
      await new Promise(r => setTimeout(r, 800));  setStage("embedding");
      await new Promise(r => setTimeout(r, 1000)); setStage("graphing");
      await new Promise(r => setTimeout(r, 1200));
      // Reveal extracted entities one by one
      const extracted = ["Pump P-102", "Bearing Failure", "OISD-STD-105", "Lubrication Gap", "SKF 6312-2RS1"];
      for (const e of extracted) {
        setEntities(prev => [...prev, e]);
        await new Promise(r => setTimeout(r, 300));
      }
      setStage("done"); setDone(true);
    })();
  });

  const currentIdx = PROCESSING_STAGES.findIndex(s => s.stage === stage);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: "rgba(3,7,18,0.8)", backdropFilter: "blur(16px)" }}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="glass w-full max-w-md rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="font-display font-bold text-white text-lg">Processing Document</p>
            <p className="text-xs text-[#4A6080] mt-0.5 truncate max-w-xs">{doc.name}</p>
          </div>
          {done && <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/5 text-[#4A6080] hover:text-white transition-colors"><X size={16} /></button>}
        </div>

        {/* Stage pipeline */}
        <div className="space-y-2 mb-5">
          {PROCESSING_STAGES.map((s, i) => {
            const isCurrent = s.stage === stage || (s.stage === "done" && done);
            const isPast = i < currentIdx || done;
            const c = s.color;
            const Icon = s.icon;
            return (
              <motion.div key={s.stage} initial={{ opacity: 0.3 }} animate={{ opacity: isPast || isCurrent ? 1 : 0.3 }}
                className="flex items-center gap-3 p-3 rounded-2xl transition-all"
                style={{ background: isCurrent ? `${c}12` : "rgba(255,255,255,0.03)", border: `1px solid ${isCurrent ? `${c}25` : "rgba(255,255,255,0.04)"}` }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${c}20` }}>
                  <Icon size={15} style={{ color: c }} className={isCurrent && !done && s.stage !== "done" ? "animate-spin" : ""} />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-white">{s.label}</p>
                  <p className="text-[11px] text-[#4A6080]">{s.sub}</p>
                </div>
                {(isPast || (s.stage === "done" && done)) && (
                  <CheckCircle2 size={15} style={{ color: c }} />
                )}
                {isCurrent && !isPast && s.stage !== "done" && (
                  <motion.div animate={{ opacity: [1,0.3,1] }} transition={{ duration: 0.7, repeat: Infinity }}
                    className="w-10 h-1.5 rounded-full" style={{ background: `${c}40` }} />
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Extracted entities */}
        <AnimatePresence>
          {entities.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
              className="overflow-hidden">
              <div className="p-4 rounded-2xl" style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.15)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <Network size={13} className="text-cyan-400" />
                  <p className="text-xs font-semibold text-cyan-400">+{entities.length} entities extracted to Knowledge Graph</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {entities.map((e, i) => (
                    <motion.span key={e} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="badge badge-cyan flex items-center gap-1">
                      <motion.div animate={{ scale: [1,1.4,1] }} transition={{ duration: 0.4 }}
                        className="w-1 h-1 rounded-full bg-cyan-400" />
                      {e}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {done && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
            <button onClick={onClose}
              className="w-full btn-primary py-3 rounded-2xl flex items-center justify-center gap-2">
              <CheckCircle2 size={16} /> View in Knowledge Graph
              <ChevronRight size={14} />
            </button>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

/* ─── Doc Card ───────────────────────────────────────────────────────────── */
function DocCard({ doc, selected, onSelect }: { doc: DocFile; selected: boolean; onSelect: () => void }) {
  const tc = TYPE_CONFIG[doc.type] ?? TYPE_CONFIG.PDF;
  const sc = STATUS_CONFIG[doc.status] ?? STATUS_CONFIG.pending;
  const Icon = sc.icon;
  return (
    <motion.div layout whileHover={{ y: -1 }} onClick={onSelect}
      className={`glass-card p-4 rounded-2xl cursor-pointer transition-all ${selected ? "border-blue-500/30" : ""}`}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: tc.bg }}>
          <FileText size={18} style={{ color: tc.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{doc.name}</p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className={`badge ${sc.badge} flex items-center gap-1`}>
              <Icon size={9} className={["processing","chunking","embedding","graphing"].includes(doc.status) ? "animate-spin" : ""} />
              {sc.label}
            </span>
            <span className="text-[10px] text-[#4A6080]">{doc.size}</span>
            {doc.chunks > 0 && <span className="text-[10px] text-[#4A6080]">{doc.chunks} chunks</span>}
            {doc.entities && <span className="text-[10px] text-cyan-500/70">{doc.entities.length} entities</span>}
          </div>
          <p className="text-xs text-[#4A6080] mt-2 line-clamp-2 leading-relaxed">{doc.preview}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {doc.tags.map(t => <span key={t} className="badge badge-neutral"><Tag size={8} />{t}</span>)}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocFile[]>(INITIAL_DOCS);
  const [search, setSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<string|null>(null);
  const [processingDoc, setProcessingDoc] = useState<DocFile|null>(null);

  const addDocs = useCallback((files: File[]) => {
    const newDocs: DocFile[] = files.map(f => ({
      id: Date.now() + f.name, name: f.name,
      type: f.name.endsWith(".pdf") ? "PDF" : f.name.endsWith(".xlsx") ? "Excel" : "Word",
      size: `${(f.size/1024/1024).toFixed(1)} MB`,
      status: "chunking" as const, date: new Date().toISOString().split("T")[0],
      chunks: 0, tags: ["New"], preview: "Processing document…", entities: [],
    }));
    setDocs(prev => [...newDocs, ...prev]);
    // Show processing overlay for first file
    setProcessingDoc(newDocs[0]);
    // After processing, mark as indexed
    setTimeout(() => {
      setDocs(prev => prev.map(d =>
        newDocs.find(n => n.id === d.id)
          ? { ...d, status: "indexed", chunks: Math.floor(Math.random()*60+20), entities: ["Pump P-102","Bearing Failure","OISD-STD-105"] }
          : d
      ));
    }, 4500);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    addDocs(Array.from(e.dataTransfer.files));
  }, [addDocs]);

  const filtered = docs.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );
  const selDoc = docs.find(d => d.id === selected);

  return (
    <>
      {/* P2: Processing overlay */}
      <AnimatePresence>
        {processingDoc && (
          <ProcessingOverlay doc={processingDoc} onClose={() => setProcessingDoc(null)} />
        )}
      </AnimatePresence>

      <div className="flex h-full overflow-hidden">
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden p-6 space-y-5">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between flex-shrink-0">
            <div>
              <h1 className="font-display font-bold text-3xl text-white">Document Intelligence</h1>
              <p className="text-sm text-[#4A6080] mt-0.5">
                {docs.filter(d=>d.status==="indexed").length} indexed · {docs.reduce((a,d)=>a+d.chunks,0)} chunks · {docs.flatMap(d=>d.entities??[]).length} graph entities
              </p>
            </div>
            <label className="btn-primary flex items-center gap-2 py-2 px-4 text-sm cursor-pointer">
              <FilePlus size={14} /> Upload Document
              <input type="file" multiple accept=".pdf,.xlsx,.docx,.txt" className="hidden"
                onChange={e => addDocs(Array.from(e.target.files ?? []))} />
            </label>
          </motion.div>

          {/* Search */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="glass flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl focus-within:border-blue-500/25 transition-colors">
              <Search size={15} className="text-[#4A6080]" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by filename, tag, or content…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-[#4A6080] outline-none" />
            </div>
            <button className="btn-ghost flex items-center gap-2 py-3 px-4 text-sm rounded-2xl">
              <Filter size={14} /> Filter
            </button>
          </div>

          {/* Drop zone */}
          <motion.div
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)} onDrop={onDrop}
            animate={{ borderColor: dragging ? "rgba(59,130,246,0.6)" : "rgba(59,130,246,0.12)",
                       background: dragging ? "rgba(59,130,246,0.08)" : "rgba(10,31,53,0.2)" }}
            className="border-2 border-dashed rounded-2xl flex flex-col items-center justify-center py-6 flex-shrink-0 transition-all cursor-pointer"
            style={{ borderColor: "rgba(59,130,246,0.12)" }}>
            <motion.div animate={{ y: dragging ? -4 : 0 }} transition={{ duration: 0.2 }}>
              <Upload size={24} className="text-blue-400/50 mb-2" />
            </motion.div>
            <p className="text-sm text-[#4A6080]">Drop PDFs, SOPs, Excel, Word files here</p>
            <p className="text-xs text-[#2D4A6B] mt-0.5">OCR · Semantic chunking · Knowledge graph extraction · Max 50 MB</p>
          </motion.div>

          {/* List */}
          <div className="flex-1 overflow-y-auto space-y-3">
            <AnimatePresence>
              {filtered.map(doc => (
                <motion.div key={doc.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}>
                  <DocCard doc={doc} selected={selected===doc.id} onSelect={() => setSelected(selected===doc.id ? null : doc.id)} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Preview pane */}
        <AnimatePresence>
          {selDoc && (
            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.3 }}
              className="flex-shrink-0 border-l border-white/5 flex flex-col overflow-hidden">
              <div className="p-5 flex-1 overflow-y-auto space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#4A6080] uppercase tracking-wider">Document Details</p>
                  <button onClick={() => setSelected(null)} className="text-[#4A6080] hover:text-white transition-colors"><X size={15} /></button>
                </div>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={TYPE_CONFIG[selDoc.type] ? { background: TYPE_CONFIG[selDoc.type].bg } : {}}>
                  <FileText size={22} style={{ color: TYPE_CONFIG[selDoc.type]?.color }} />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm leading-snug">{selDoc.name}</p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap text-[10px] text-[#4A6080]">
                    <span>{selDoc.type}</span><span>·</span><span>{selDoc.size}</span><span>·</span><span>{selDoc.date}</span>
                  </div>
                </div>
                {selDoc.chunks > 0 && (
                  <div className="p-3 rounded-xl" style={{ background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.1)" }}>
                    <p className="text-[11px] font-semibold text-blue-400 mb-1">Semantic Chunks</p>
                    <p className="font-mono text-xl font-bold text-white">{selDoc.chunks}</p>
                    <p className="text-[10px] text-[#4A6080]">indexed in ChromaDB</p>
                  </div>
                )}
                {selDoc.entities && selDoc.entities.length > 0 && (
                  <div className="p-3 rounded-xl" style={{ background: "rgba(6,182,212,0.06)", border: "1px solid rgba(6,182,212,0.12)" }}>
                    <p className="text-[11px] font-semibold text-cyan-400 mb-2 flex items-center gap-1.5"><Network size={11} />Graph Entities</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selDoc.entities.map(e => <span key={e} className="badge badge-cyan">{e}</span>)}
                    </div>
                  </div>
                )}
                <div className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <p className="text-[11px] font-semibold text-[#4A6080] mb-1">Preview</p>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{selDoc.preview}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold text-[#4A6080] mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selDoc.tags.map(t => <span key={t} className="badge badge-neutral"><Tag size={9} />{t}</span>)}
                  </div>
                </div>
                <button className="w-full btn-ghost flex items-center justify-center gap-2 py-2.5 text-sm text-rose-400/70 hover:text-rose-400 border-rose-500/10 hover:border-rose-500/20 rounded-xl">
                  <Trash2 size={13} /> Remove Document
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
