import React, { useEffect, useState, useRef } from 'react';
import { API } from '../utils/api';

export default function SkillGraphPage() {
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Selected node details state
  const [selectedNode, setSelectedNode] = useState(null);
  
  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, learned, to-learn

  const containerRef = useRef(null);

  useEffect(() => {
    fetchGraph();
  }, []);

  const fetchGraph = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await API.getSkillGraph();
      setGraph(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load skill graph.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center h-full">
        <div className="text-center space-y-md">
          <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
          <p className="text-on-surface-variant font-semibold">Generating skill graph relationships...</p>
        </div>
      </div>
    );
  }

  if (error || !graph) {
    return (
      <div className="flex-grow flex items-center justify-center h-full p-md">
        <div className="bg-white border border-surface-variant rounded-xl p-xl max-w-md text-center shadow-lg">
          <span className="material-symbols-outlined text-error text-5xl mb-md">hub</span>
          <h3 className="text-xl font-bold mb-xs">No Graph Generated</h3>
          <p className="text-on-surface-variant mb-md">{error || 'Please complete onboarding to generate your skill network.'}</p>
        </div>
      </div>
    );
  }

  const { nodes = [], edges = [] } = graph;

  // Let's lay out the nodes into 3 layers:
  // Layer 1 (Left): Foundations (HTML, CSS, Linux, Python, Basic math, SQL)
  // Layer 2 (Middle): Core (JS, React, Docker, CI/CD, Statistics, Data Viz)
  // Layer 3 (Right): Advanced (Node, K8s, AWS, ML, Deep Learning)
  const groupNodesByLayer = (nodeList) => {
    const layer1 = [];
    const layer2 = [];
    const layer3 = [];

    // Let's count sources and targets from edges
    const sourceCounts = {};
    const targetCounts = {};
    
    edges.forEach(e => {
      sourceCounts[e.source.toLowerCase()] = (sourceCounts[e.source.toLowerCase()] || 0) + 1;
      targetCounts[e.target.toLowerCase()] = (targetCounts[e.target.toLowerCase()] || 0) + 1;
    });

    nodeList.forEach(node => {
      const nameKey = node.name.toLowerCase();
      const isSource = sourceCounts[nameKey] > 0;
      const isTarget = targetCounts[nameKey] > 0;

      if (!isTarget) {
        layer1.push(node);
      } else if (isTarget && isSource) {
        layer2.push(node);
      } else {
        layer3.push(node);
      }
    });

    // If there are no edges, distribute nodes evenly across the three layers for clean visual spacing
    const hasEdges = edges && edges.length > 0;
    if (!hasEdges && nodeList.length > 2) {
      const part = Math.ceil(nodeList.length / 3);
      const l1 = nodeList.slice(0, part);
      const l2 = nodeList.slice(part, part * 2);
      const l3 = nodeList.slice(part * 2);
      return [l1, l2, l3];
    }

    // Make sure layers are populated to look good visually
    if (layer1.length === 0 && nodeList.length > 0) {
      layer1.push(nodeList[0]);
    }
    if (layer3.length === 0 && nodeList.length > 1) {
      layer3.push(nodeList[nodeList.length - 1]);
    }
    // If layer 2 is empty, put any remaining nodes there
    if (layer2.length === 0) {
      nodeList.forEach(node => {
        if (!layer1.includes(node) && !layer3.includes(node)) {
          layer2.push(node);
        }
      });
    }

    return [layer1, layer2, layer3];
  };

  const [col1, col2, col3] = groupNodesByLayer(nodes);

  // Position nodes on a grid
  const nodePositions = {};
  const assignPositions = (col, colIndex, totalCols) => {
    const x = (colIndex / (totalCols + 1)) * 100; // in percent
    col.forEach((node, idx) => {
      const y = ((idx + 1) / (col.length + 1)) * 100; // in percent
      nodePositions[node.name.toLowerCase()] = { x, y, node };
    });
  };

  assignPositions(col1, 1, 3);
  assignPositions(col2, 2, 3);
  assignPositions(col3, 3, 3);

  // Fallback positions for nodes that didn't get classified
  nodes.forEach(node => {
    const key = node.name.toLowerCase();
    if (!nodePositions[key]) {
      nodePositions[key] = { x: 50, y: 50, node };
    }
  });


  const filteredNodes = nodes.filter(node => {
    const matchesSearch = node.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || node.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100">
      
      {/* Graph Canvas */}
      <div className="flex-grow p-4 md:p-8 flex flex-col h-full overflow-hidden">
        <div className="border-b border-slate-200/80 dark:border-zinc-800 pb-4 mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-xs">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>hub</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white font-heading">
                Skill Knowledge Network
              </h2>
              <p className="text-slate-500 dark:text-zinc-400 text-xs">
                Prerequisite dependency graph. Click any node to inspect market demand, prerequisites, and downstream capabilities.
              </p>
            </div>
          </div>
          
          {/* Controls: Search and Status Filters */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">search</span>
              <input
                type="text"
                placeholder="Search skills..."
                className="pl-9 pr-3 py-1.5 w-full md:w-48 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition shadow-2xs"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition shadow-2xs cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Skills</option>
              <option value="learned">Mastered</option>
              <option value="to-learn">In Roadmap</option>
            </select>
          </div>
        </div>

        {/* Graph Render Container */}
        <div 
          ref={containerRef}
          className="flex-1 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-2xl relative shadow-xs overflow-hidden min-h-[400px]"
        >
          {/* Background grid representation */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none opacity-80"></div>

          {/* SVG Connecting Edges */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#cbd5e1" className="dark:fill-zinc-700" />
              </marker>
              <marker
                id="arrow-learned"
                viewBox="0 0 10 10"
                refX="22"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
              </marker>
            </defs>
            {edges.map((edge, idx) => {
              const start = nodePositions[edge.source.toLowerCase()];
              const end = nodePositions[edge.target.toLowerCase()];
              if (!start || !end) return null;

              const isLearned = start.node.status === 'learned' && end.node.status === 'learned';

              return (
                <line
                  key={idx}
                  x1={`${start.x}%`}
                  y1={`${start.y}%`}
                  x2={`${end.x}%`}
                  y2={`${end.y}%`}
                  stroke={isLearned ? '#10b981' : '#cbd5e1'}
                  className="dark:stroke-zinc-700"
                  strokeWidth={isLearned ? '2.5' : '1.5'}
                  strokeDasharray={isLearned ? 'none' : '4,4'}
                  markerEnd={isLearned ? 'url(#arrow-learned)' : 'url(#arrow)'}
                />
              );
            })}
          </svg>

          {/* Render Nodes */}
          {Object.entries(nodePositions).map(([key, pos]) => {
            const { node, x, y } = pos;
            const isLearned = node.status === 'learned';
            const isSelected = selectedNode?.name === node.name;
            const isHighlighted = filteredNodes.some(fn => fn.name === node.name);

            return (
              <div
                key={node.name}
                style={{ left: `${x}%`, top: `${y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group transition-all duration-300"
              >
                <button
                  onClick={() => setSelectedNode(node)}
                  className={`px-3.5 py-2 font-bold text-xs rounded-xl shadow-xs cursor-pointer hover:scale-105 transition-all duration-300 flex items-center gap-1.5 border ${
                    isLearned
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-750 text-slate-800 dark:text-zinc-100 border-slate-300 dark:border-zinc-700'
                  } ${isSelected ? 'ring-4 ring-emerald-500/40 border-emerald-500 scale-105' : ''} ${
                    !isHighlighted && (searchTerm || statusFilter !== 'all') ? 'opacity-25 scale-95' : 'opacity-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {isLearned ? 'verified' : 'circle'}
                  </span>
                  <span>{node.name}</span>
                </button>
              </div>
            );
          })}

          {/* Legend indicator */}
          <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-xl px-3 py-2 flex items-center gap-4 z-30 shadow-xs">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              Mastered
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-300">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-zinc-600 border border-slate-400"></span>
              In Roadmap
            </div>
          </div>
        </div>
      </div>

      {/* Details Side Inspector Panel */}
      {selectedNode && (
        <div className="w-full md:w-88 border-t md:border-t-0 md:border-l border-slate-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-5 md:p-6 flex flex-col gap-4 z-20 shrink-0 h-1/2 md:h-full overflow-y-auto animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-200/80 dark:border-zinc-800 pb-3">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm font-heading">
              <span className="material-symbols-outlined text-purple-600 dark:text-purple-400 text-lg">info</span>
              Skill Inspector
            </h3>
            <button 
              onClick={() => setSelectedNode(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold uppercase tracking-wider block">Skill Focus</span>
            <h4 className="font-bold text-lg text-slate-900 dark:text-white">{selectedNode.name}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                selectedNode.status === 'learned' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
              }`}>
                {selectedNode.status === 'learned' ? 'Status: Mastered' : 'Status: In Active Roadmap'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-200/80 dark:border-zinc-800 pt-4 space-y-4 flex-grow">
            {/* Market Demand Stats */}
            <div className="p-3.5 bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/70 dark:border-zinc-700 rounded-xl space-y-2">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider block">Market Metrics</span>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-750 rounded-lg">
                  <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{selectedNode.demandScore || 80}/100</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium">Demand Score</div>
                </div>
                <div className="p-2 bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-750 rounded-lg">
                  <div className="text-sm font-extrabold text-blue-600 dark:text-blue-400">+{selectedNode.growthRate || 12}%</div>
                  <div className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium">YoY Growth</div>
                </div>
              </div>
            </div>

            {/* Prerequisites */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider block">Prerequisites</span>
              {selectedNode.prerequisites && selectedNode.prerequisites.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedNode.prerequisites.map(p => (
                    <span key={p} className="px-2 py-0.5 bg-slate-100 dark:bg-zinc-800 rounded-md border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-300">
                      {p}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 dark:text-zinc-500">None. Foundational entry skill.</span>
              )}
            </div>

            {/* Dependencies */}
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold uppercase tracking-wider block">Unlocks Downstream</span>
              {selectedNode.dependencies && selectedNode.dependencies.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedNode.dependencies.map(d => (
                    <span key={d} className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-md border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      {d}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-400 dark:text-zinc-500">Terminal node in this domain.</span>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
