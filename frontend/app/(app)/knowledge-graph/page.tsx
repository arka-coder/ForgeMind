"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ReactFlow, Node, Edge, Background, Controls, MiniMap,
  NodeTypes, useNodesState, useEdgesState, MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Network, Search, X,
  Cpu, AlertTriangle, FileText, Shield, Zap, Users, GitBranch
} from "lucide-react";

// ─── Typed node data ──────────────────────────────────────────────────────────
interface NodeData extends Record<string, unknown> {
  label: string;
  type: string;
  status?: string;
}

type AppNode = Node<NodeData>;

// ─── Node Types & Colors ──────────────────────────────────────────────────────
const NODE_CONFIG: Record<string, { color: string; bg: string; icon: any; label: string }> = {
  Equipment: { color: "#3B82F6", bg: "rgba(59,130,246,0.12)", icon: Cpu, label: "Equipment" },
  Failure: { color: "#EF4444", bg: "rgba(239,68,68,0.12)", icon: AlertTriangle, label: "Failure" },
  RootCause: { color: "#8B5CF6", bg: "rgba(139,92,246,0.12)", icon: GitBranch, label: "Root Cause" },
  Inspection: { color: "#06B6D4", bg: "rgba(6,182,212,0.12)", icon: FileText, label: "Inspection" },
  Regulation: { color: "#10B981", bg: "rgba(16,185,129,0.12)", icon: Shield, label: "Regulation" },
  Action: { color: "#F59E0B", bg: "rgba(245,158,11,0.12)", icon: Zap, label: "Action" },
  Document: { color: "#94A3B8", bg: "rgba(148,163,184,0.12)", icon: FileText, label: "Document" },
  Person: { color: "#F472B6", bg: "rgba(244,114,182,0.12)", icon: Users, label: "Person" },
};

// ─── Custom Node ──────────────────────────────────────────────────────────────
function CustomNode({ data, selected }: { data: NodeData; selected?: boolean }) {
  const config = NODE_CONFIG[data.type] || NODE_CONFIG.Equipment;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.06, transition: { duration: 0.15 } }}
      style={{
        border: `1.5px solid ${selected ? config.color : config.color}30`,
        background: selected ? `${config.color}18` : config.bg,
        backdropFilter: "blur(10px)",
        boxShadow: selected
          ? `0 0 0 1px ${config.color}40, 0 0 30px ${config.color}25, 0 8px 32px rgba(0,0,0,0.4)`
          : "0 4px 16px rgba(0,0,0,0.3)",
      }}
      className="px-3 py-2.5 rounded-xl min-w-[130px] cursor-pointer transition-colors"
    >
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${config.color}18`, border: `1px solid ${config.color}25` }}>
          <Icon size={13} style={{ color: config.color }} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-white leading-tight truncate max-w-[110px]">
            {data.label}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: config.color, boxShadow: `0 0 6px ${config.color}` }} />
            <p className="text-2xs leading-tight" style={{ color: config.color }}>{data.type}</p>
          </div>
        </div>
      </div>
      {data.status && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${
            data.status === "failed" || data.status === "overdue" ? "bg-red-500" :
            data.status === "warning" ? "bg-amber-400" :
            data.status === "in_progress" ? "bg-blue-400" :
            data.status === "planned" ? "bg-yellow-400" :
            "bg-green-400"
          }`} style={{
            boxShadow: data.status === "failed" ? "0 0 6px rgba(239,68,68,0.6)" :
                       data.status === "warning" ? "0 0 6px rgba(245,158,11,0.6)" :
                       "0 0 6px rgba(16,185,129,0.6)"
          }} />
          <span className="text-2xs font-medium" style={{
            color: data.status === "failed" || data.status === "overdue" ? "#EF4444" :
                   data.status === "warning" ? "#F59E0B" :
                   data.status === "in_progress" ? "#60A5FA" :
                   data.status === "planned" ? "#FBBF24" :
                   "#10B981"
          }}>{data.status}</span>
        </div>
      )}
    </motion.div>
  );
}

const nodeTypes: NodeTypes = { custom: CustomNode as any };

// ─── Demo Graph Layout ─────────────────────────────────────────────────────────
const DEMO_NODES: AppNode[] = [
  { id: "eq-001", type: "custom", position: { x: 300, y: 200 }, data: { label: "Pump P-101", type: "Equipment", status: "failed" } },
  { id: "eq-002", type: "custom", position: { x: 100, y: 200 }, data: { label: "Pump P-102", type: "Equipment", status: "warning" } },
  { id: "eq-003", type: "custom", position: { x: 500, y: 200 }, data: { label: "Motor M-101", type: "Equipment", status: "operational" } },
  { id: "eq-004", type: "custom", position: { x: 300, y: 50 }, data: { label: "PV-201", type: "Equipment", status: "overdue" } },
  { id: "fail-001", type: "custom", position: { x: 180, y: 380 }, data: { label: "Bearing Failure", type: "Failure" } },
  { id: "fail-002", type: "custom", position: { x: 420, y: 380 }, data: { label: "Seal Leak", type: "Failure" } },
  { id: "fail-003", type: "custom", position: { x: 300, y: 520 }, data: { label: "Vibration Anomaly", type: "Failure" } },
  { id: "rc-001", type: "custom", position: { x: 50, y: 520 }, data: { label: "Inadequate Lubrication", type: "RootCause" } },
  { id: "rc-002", type: "custom", position: { x: 560, y: 520 }, data: { label: "Misalignment", type: "RootCause" } },
  { id: "insp-001", type: "custom", position: { x: 300, y: 680 }, data: { label: "IR-2024-089", type: "Inspection" } },
  { id: "reg-001", type: "custom", position: { x: 650, y: 200 }, data: { label: "OISD-STD-105", type: "Regulation" } },
  { id: "reg-002", type: "custom", position: { x: 650, y: 50 }, data: { label: "Factory Act 1948", type: "Regulation" } },
  { id: "act-001", type: "custom", position: { x: 50, y: 680 }, data: { label: "Replace Bearing", type: "Action", status: "in_progress" } },
  { id: "act-002", type: "custom", position: { x: 550, y: 680 }, data: { label: "Install Vibration Sensor", type: "Action", status: "planned" } },
];

const edgeStyle = { stroke: "rgba(59,130,246,0.3)", strokeWidth: 1.5 };
const labelStyle = { fontSize: 10, fontWeight: 600, color: "#94A3B8", fontFamily: "JetBrains Mono, monospace" };
const labelBg = { style: { fill: "rgba(10,31,53,0.85)", stroke: "rgba(59,130,246,0.15)", strokeWidth: 0.5, rx: 4 }, padding: 6 };

const DEMO_EDGES: Edge[] = [
  { id: "e1", source: "eq-001", target: "fail-001", label: "HAS_FAILURE", style: edgeStyle, labelStyle, labelBgStyle: labelBg.style, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#3B82F633", width: 12, height: 8 } },
  { id: "e2", source: "eq-001", target: "fail-002", label: "HAS_FAILURE", style: edgeStyle, labelStyle, labelBgStyle: labelBg.style, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#3B82F633", width: 12, height: 8 } },
  { id: "e3", source: "eq-001", target: "fail-003", label: "HAS_FAILURE", style: edgeStyle, labelStyle, labelBgStyle: labelBg.style, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#3B82F633", width: 12, height: 8 } },
  { id: "e4", source: "eq-001", target: "eq-003", label: "DRIVEN_BY", style: { ...edgeStyle, stroke: "rgba(6,182,212,0.35)" }, labelStyle: { ...labelStyle, color: "#22D3EE" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(6,182,212,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#06B6D433", width: 12, height: 8 } },
  { id: "e5", source: "fail-001", target: "rc-001", label: "CAUSED_BY", style: { ...edgeStyle, stroke: "rgba(139,92,246,0.35)" }, labelStyle: { ...labelStyle, color: "#A78BFA" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(139,92,246,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#8B5CF633", width: 12, height: 8 } },
  { id: "e6", source: "fail-002", target: "rc-001", label: "CAUSED_BY", style: { ...edgeStyle, stroke: "rgba(139,92,246,0.35)" }, labelStyle: { ...labelStyle, color: "#A78BFA" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(139,92,246,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#8B5CF633", width: 12, height: 8 } },
  { id: "e7", source: "fail-003", target: "rc-002", label: "CAUSED_BY", style: { ...edgeStyle, stroke: "rgba(139,92,246,0.35)" }, labelStyle: { ...labelStyle, color: "#A78BFA" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(139,92,246,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#8B5CF633", width: 12, height: 8 } },
  { id: "e8", source: "insp-001", target: "fail-003", label: "DETECTED", style: { ...edgeStyle, stroke: "rgba(6,182,212,0.35)" }, labelStyle: { ...labelStyle, color: "#22D3EE" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(6,182,212,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#06B6D433", width: 12, height: 8 } },
  { id: "e9", source: "reg-001", target: "eq-001", label: "GOVERNS", style: { ...edgeStyle, stroke: "rgba(16,185,129,0.35)" }, labelStyle: { ...labelStyle, color: "#34D399" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(16,185,129,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#10B98133", width: 12, height: 8 } },
  { id: "e10", source: "reg-002", target: "eq-004", label: "GOVERNS", style: { ...edgeStyle, stroke: "rgba(16,185,129,0.35)" }, labelStyle: { ...labelStyle, color: "#34D399" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(16,185,129,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#10B98133", width: 12, height: 8 } },
  { id: "e11", source: "fail-001", target: "act-001", label: "REQUIRES", style: { ...edgeStyle, stroke: "rgba(245,158,11,0.35)" }, labelStyle: { ...labelStyle, color: "#FBBF24" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(245,158,11,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#F59E0B33", width: 12, height: 8 } },
  { id: "e12", source: "fail-003", target: "act-002", label: "REQUIRES", style: { ...edgeStyle, stroke: "rgba(245,158,11,0.35)" }, labelStyle: { ...labelStyle, color: "#FBBF24" }, labelBgStyle: { ...labelBg.style, stroke: "rgba(245,158,11,0.2)" }, labelBgPadding: [6, 3] as [number, number], labelBgBorderRadius: 4, markerEnd: { type: MarkerType.ArrowClosed, color: "#F59E0B33", width: 12, height: 8 } },
];

// ─── Stat Counter ─────────────────────────────────────────────────────────────
function StatCounter({ to, suffix = "", label, color = "#3B82F6" }: { to: number; suffix?: string; label: string; color?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const dur = 1200, step = 16, ticks = dur / step;
      let tick = 0;
      const id = setInterval(() => {
        tick++;
        setVal(Math.round(to * (tick / ticks)));
        if (tick >= ticks) clearInterval(id);
      }, step);
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [to]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1">
      <span className="font-mono text-lg font-bold" style={{ color }}>{val}{suffix}</span>
      <span className="text-2xs text-text-muted">{label}</span>
    </div>
  );
}

// ─── Knowledge Graph Page ─────────────────────────────────────────────────────
export default function KnowledgeGraphPage() {
  const [nodes, , onNodesChange] = useNodesState<AppNode>(DEMO_NODES);
  const [edges, , onEdgesChange] = useEdgesState(DEMO_EDGES);
  const [selectedNode, setSelectedNode] = useState<AppNode | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const filteredNodes = nodes.map((n) => ({
    ...n,
    hidden:
      (filterType ? n.data.type !== filterType : false) ||
      (search ? !n.data.label.toLowerCase().includes(search.toLowerCase()) : false),
  }));

  const handleNodeClick = useCallback((_: any, node: AppNode) => {
    setSelectedNode(node);
  }, []);

  const paneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  return (
    <div className="flex h-full overflow-hidden relative">
      {/* Subtle background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="aurora-orb aurora-orb-1" style={{ top: "10%", left: "5%" }} />
        <div className="aurora-orb aurora-orb-2" style={{ bottom: "10%", right: "5%" }} />
      </div>

      {/* ── Sidebar ──────────────────────────────────────────────────────────── */}
      <div className="w-72 flex-shrink-0 border-r border-white/5 flex flex-col bg-black/30 backdrop-blur-2xl relative z-10">
        {/* Header */}
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Network size={15} className="text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Knowledge Graph</h2>
              <p className="text-2xs text-text-muted">Entity relationship explorer</p>
            </div>
          </div>
          <div className="relative group">
            <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted transition-colors group-focus-within:text-blue-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search entities..."
              className="w-full pl-8 pr-3 py-2.5 bg-white/5 border border-white/8 rounded-xl
                text-xs text-white placeholder:text-text-muted/60
                focus:outline-none focus:border-blue-500/30 focus:bg-white/[0.07]
                transition-all duration-200"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors">
                <X size={10} />
              </button>
            )}
          </div>
        </div>

        {/* Entity type filters */}
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-2xs font-semibold text-text-muted uppercase tracking-widest">Entity Types</p>
            {filterType && (
              <button onClick={() => setFilterType(null)}
                className="text-2xs text-text-muted hover:text-blue-400 transition-colors flex items-center gap-1">
                <X size={8} /> Clear
              </button>
            )}
          </div>
          <div className="space-y-1">
            {Object.entries(NODE_CONFIG).map(([type, cfg]) => {
              const Icon = cfg.icon;
              const count = nodes.filter((n) => n.data.type === type).length;
              if (count === 0) return null;
              const isActive = filterType === type;
              return (
                <motion.button
                  key={type} layout
                  onClick={() => setFilterType(isActive ? null : type)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs
                    transition-all duration-200 relative overflow-hidden ${
                    isActive
                      ? "text-white"
                      : "text-text-secondary hover:text-white hover:bg-white/[0.03]"
                  }`}
                  style={{ background: isActive ? `${cfg.color}12` : "transparent" }}
                >
                  {isActive && (
                    <motion.div layoutId="filterActive"
                      className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full"
                      style={{ background: cfg.color, boxShadow: `0 0 8px ${cfg.color}` }}
                    />
                  )}
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}20` }}>
                    <Icon size={11} style={{ color: cfg.color }} />
                  </div>
                  <span className="flex-1 text-left">{type}</span>
                  <span className="font-mono text-2xs font-bold" style={{ color: cfg.color, opacity: isActive ? 1 : 0.6 }}>{count}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Graph stats */}
        <div className="p-5 border-b border-white/5">
          <p className="text-2xs font-semibold text-text-muted uppercase tracking-widest mb-4">Graph Stats</p>
          <div className="grid grid-cols-2 gap-3">
            <StatCounter to={nodes.length} label="Nodes" color="#3B82F6" />
            <StatCounter to={edges.length} label="Edges" color="#06B6D4" />
            <StatCounter to={nodes.filter(n => n.data.type === "Equipment").length} label="Equipment" color="#8B5CF6" />
            <StatCounter to={nodes.filter(n => n.data.type === "Failure").length} label="Failures" color="#EF4444" />
          </div>
        </div>

        {/* Node detail panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="p-5 border-b border-white/5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-white">Node Details</p>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => setSelectedNode(null)}
                    className="w-5 h-5 rounded-md bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors">
                    <X size={10} className="text-text-muted" />
                  </motion.button>
                </div>
                {(() => {
                  const d = selectedNode.data;
                  const cfg = NODE_CONFIG[d.type] || NODE_CONFIG.Equipment;
                  const Icon = cfg.icon;
                  const connectedEdges = edges.filter(e => e.source === selectedNode.id || e.target === selectedNode.id);
                  return (
                    <div className="space-y-4">
                      <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}25` }}>
                          <Icon size={16} style={{ color: cfg.color }} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white">{d.label}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }} />
                            <p className="text-2xs font-medium" style={{ color: cfg.color }}>{d.type}</p>
                          </div>
                        </div>
                      </motion.div>
                      {d.status && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                          className="flex items-center justify-between p-2.5 rounded-lg bg-white/[0.02]">
                          <span className="text-2xs text-text-muted">Status</span>
                          <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              d.status === "failed" || d.status === "overdue" ? "bg-red-500" :
                              d.status === "warning" ? "bg-amber-400" :
                              "bg-green-400"
                            }`} />
                            <span className="text-xs font-medium text-white">{d.status}</span>
                          </div>
                        </motion.div>
                      )}
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                        <p className="text-2xs text-text-muted mb-2">Connected Edges</p>
                        <div className="space-y-1.5">
                          {connectedEdges.slice(0, 5).map(e => {
                            const isSource = e.source === selectedNode.id;
                            const otherId = isSource ? e.target : e.source;
                            const otherNode = nodes.find(n => n.id === otherId);
                            const otherConfig = otherNode ? NODE_CONFIG[otherNode.data.type] : null;
                            return (
                              <div key={e.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.02]">
                                <div className="flex-1 min-w-0">
                                  <p className="text-2xs text-text-muted truncate">
                                    {isSource ? "→" : "←"} {otherNode?.data.label || otherId}
                                  </p>
                                </div>
                                {otherConfig && (
                                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: otherConfig.color }} />
                                )}
                              </div>
                            );
                          })}
                          {connectedEdges.length > 5 && (
                            <p className="text-2xs text-text-muted text-center">+{connectedEdges.length - 5} more</p>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom branding */}
        <div className="mt-auto p-5 border-t border-white/5">
          <div className="flex items-center gap-2 opacity-40">
            <div className="w-4 h-4 rounded-md bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <Network size={7} className="text-white" />
            </div>
            <span className="text-2xs text-text-muted">ForgeMind Knowledge Graph</span>
          </div>
        </div>
      </div>

      {/* ── Graph canvas ────────────────────────────────────────────────────── */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={filteredNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          onPaneClick={paneClick}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.3}
          maxZoom={2.5}
          className="bg-background"
          defaultEdgeOptions={{ zIndex: 1 }}
          selectNodesOnDrag={false}
        >
          <Background color="#1E2A3A" gap={28} size={0.5} />
          <Controls
            showInteractive={false}
            style={{
              background: "rgba(10,31,53,0.85)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px",
              padding: "4px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            }}
          />
          <MiniMap
            style={{
              background: "rgba(10,31,53,0.85)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
            }}
            nodeColor={(n) => {
              const data = n.data as NodeData;
              const cfg = NODE_CONFIG[data?.type];
              return cfg?.color || "#3B82F6";
            }}
            maskColor="rgba(3,7,18,0.75)"
            nodeStrokeWidth={0}
            pannable
            zoomable
          />
        </ReactFlow>

        {/* Legend */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="absolute bottom-6 right-6 glass-card p-3.5 space-y-2 z-10">
          <p className="text-2xs font-semibold text-text-muted uppercase tracking-widest mb-2">Legend</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {Object.entries(NODE_CONFIG)
              .filter(([type]) => nodes.some((n) => n.data.type === type))
              .map(([type, cfg]) => {
                const Icon = cfg.icon;
                return (
                  <div key={type} className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ background: `${cfg.color}15`, border: `1px solid ${cfg.color}20` }}>
                      <Icon size={8} style={{ color: cfg.color }} />
                    </div>
                    <span className="text-2xs text-text-muted leading-tight">{type}</span>
                  </div>
                );
              })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
