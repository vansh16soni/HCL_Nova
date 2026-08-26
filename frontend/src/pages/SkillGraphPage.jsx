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
    <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden bg-background text-on-background">
      
      {/* Graph Canvas */}
      <div className="flex-grow p-md md:p-xl flex flex-col h-full overflow-hidden">
        <div className="border-b border-surface-variant/30 pb-md mb-md flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
          <div>
            <h2 className="text-2xl font-bold text-on-background flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-2xl">hub</span>
              Skill Knowledge Graph
            </h2>
            <p className="text-on-surface-variant text-sm mt-xs">
              Prerequisite network of your learning goals. Click a node to view market demand metrics.
            </p>
          </div>
          
          {/* Controls: Search and Status Filters */}
          <div className="flex items-center gap-sm w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
              <input
                type="text"
                placeholder="Search skills..."
                className="pl-xl pr-md py-1.5 w-full md:w-48 rounded-lg border border-outline-variant bg-surface text-xs focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition dark:bg-slate-800"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select
              className="px-md py-1.5 rounded-lg border border-outline-variant bg-surface text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary transition dark:bg-slate-800"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Skills</option>
              <option value="learned">Learned</option>
              <option value="to-learn">To Learn</option>
            </select>
          </div>
        </div>

        {/* Graph Render Container */}
        <div 
          ref={containerRef}
          className="flex-1 bg-surface border border-outline-variant/30 rounded-xl relative shadow-inner overflow-hidden min-h-[400px] dark:bg-slate-900"
        >
          {/* Background grid representation */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-40"></div>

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
                <path d="M 0 0 L 10 5 L 0 10 z" fill="#bbcabf" className="dark:fill-slate-600" />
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
                  className="dark:stroke-slate-700"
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
                  className={`px-md py-2 font-bold text-xs rounded-full border-2 shadow-md cursor-pointer hover:scale-105 transition-all duration-300 flex items-center gap-xs ${
                    isLearned
                      ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-white dark:border-slate-800 ring-4 ring-emerald-500/10'
                      : 'bg-blue-500 hover:bg-blue-600 text-white border-white dark:border-slate-800 ring-4 ring-blue-500/10'
                  } ${isSelected ? 'ring-primary/40 ring-[6px] border-primary scale-105' : ''} ${
                    !isHighlighted && (searchTerm || statusFilter !== 'all') ? 'opacity-30 scale-95' : 'opacity-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {isLearned ? 'verified' : 'hourglass_empty'}
                  </span>
                  {node.name}
                </button>
              </div>
            );
          })}

          {/* Legend indicator */}
          <div className="absolute bottom-md left-md bg-surface/90 dark:bg-slate-800/90 backdrop-blur border border-outline-variant/30 rounded-lg p-sm flex items-center gap-md z-30 shadow-md">
            <div className="flex items-center gap-xs text-xs font-semibold text-on-surface-variant">
              <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white dark:border-slate-800"></span>
              Learned
            </div>
            <div className="flex items-center gap-xs text-xs font-semibold text-on-surface-variant">
              <span className="w-3 h-3 rounded-full bg-blue-500 border border-white dark:border-slate-800"></span>
              To Learn
            </div>
          </div>
        </div>
      </div>

      {/* Details Side Panel */}
      {selectedNode && (
        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-surface-variant/30 bg-surface/50 dark:bg-slate-900/60 backdrop-blur-xl p-md md:p-lg flex flex-col gap-md z-20 shrink-0 h-1/2 md:h-full overflow-y-auto animate-in slide-in-from-right-5 duration-300">
          <div className="flex justify-between items-center border-b border-surface-variant/30 pb-sm">
            <h3 className="font-bold text-on-surface flex items-center gap-xs">
              <span className="material-symbols-outlined text-primary text-xl">hub</span>
              Skill Inspector
            </h3>
            <button 
              onClick={() => setSelectedNode(null)}
              className="text-on-surface-variant hover:text-on-surface p-1 rounded-full hover:bg-surface-variant/20 transition"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="space-y-sm">
            <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block">SKILL NAME</span>
            <h4 className="font-bold text-xl text-on-surface">{selectedNode.name}</h4>
            <div className="flex items-center gap-sm">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                selectedNode.status === 'learned' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400'
              }`}>
                {selectedNode.status === 'learned' ? 'Assessed: Learned' : 'Pending: To Learn'}
              </span>
            </div>
          </div>

          <div className="border-t border-surface-variant/30 pt-md space-y-md flex-grow">
            {/* Market Demand Stats */}
            <div className="space-y-sm bg-surface-variant/10 border border-outline-variant/30 rounded-lg p-sm shadow-sm">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block">Market Metrics</span>
              <div className="grid grid-cols-2 gap-sm text-center">
                <div className="p-xs bg-surface border border-outline-variant/20 rounded dark:bg-slate-800">
                  <div className="text-sm font-bold text-primary">{selectedNode.demandScore || 80}/100</div>
                  <div className="text-[9px] text-on-surface-variant font-semibold">Demand Score</div>
                </div>
                <div className="p-xs bg-surface border border-outline-variant/20 rounded dark:bg-slate-800">
                  <div className="text-sm font-bold text-secondary">+{selectedNode.growthRate || 12}%</div>
                  <div className="text-[9px] text-on-surface-variant font-semibold">Growth Rate</div>
                </div>
              </div>
            </div>

            {/* Prerequisites */}
            <div className="space-y-sm">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block">Prerequisites</span>
              {selectedNode.prerequisites && selectedNode.prerequisites.length > 0 ? (
                <div className="flex flex-wrap gap-xs">
                  {selectedNode.prerequisites.map(p => (
                    <span key={p} className="px-sm py-0.5 bg-surface rounded border border-outline-variant/30 text-xs font-semibold text-on-surface-variant dark:bg-slate-800">
                      {p}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-on-surface-variant font-semibold">No prerequisites. Foundation skill.</span>
              )}
            </div>

            {/* Dependencies */}
            <div className="space-y-sm">
              <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider block">Enables Skills</span>
              {selectedNode.dependencies && selectedNode.dependencies.length > 0 ? (
                <div className="flex flex-wrap gap-xs">
                  {selectedNode.dependencies.map(d => (
                    <span key={d} className="px-sm py-0.5 bg-surface rounded border border-outline-variant/30 text-xs font-semibold text-on-surface-variant dark:bg-slate-800">
                      {d}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-on-surface-variant font-semibold">Final node in this branch.</span>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
