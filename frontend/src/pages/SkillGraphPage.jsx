import React, { useEffect, useState, useRef } from 'react';
import { API } from '../utils/api';
import { useTheme } from '../context/ThemeContext';

export default function SkillGraphPage() {
  const { isDark } = useTheme();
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
    <div className="flex-grow flex flex-col md:flex-row h-full overflow-hidden bg-[#f4fbf4] dark:bg-[#05050f] text-on-background dark:text-zinc-100 transition-colors duration-500 animate-fade-in-up relative z-10">
      
      {/* Graph Canvas */}
      <div className="flex-grow p-md md:p-xl flex flex-col h-full overflow-hidden">
        <div className="border-b border-surface-variant/30 dark:border-zinc-800/60 pb-md mb-md flex flex-col md:flex-row justify-between items-start md:items-center gap-md">
          <div>
            <h2 className="text-2xl font-bold text-on-background dark:text-zinc-50 flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-2xl">hub</span>
              Constellation Star Map
            </h2>
            <p className="text-on-surface-variant dark:text-zinc-400 text-sm mt-xs">
              Prerequisite stellar network of your vector profile. Select a sector star to query telemetric demand.
            </p>
          </div>
          
          {/* Controls: Search and Status Filters */}
          <div className="flex items-center gap-sm w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0">
              <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant dark:text-zinc-450 text-[18px]">search</span>
              <input
                type="text"
                placeholder="Scan sector nodes..."
                className="pl-xl pr-md py-1.5 w-full md:w-48 rounded-lg border border-outline-variant/30 dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/60 text-on-surface dark:text-zinc-100 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 focus:border-transparent transition"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <select
              className="px-md py-1.5 rounded-lg border border-outline-variant/30 dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/60 text-on-surface dark:text-zinc-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-cyan-500 transition"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Sectors</option>
              <option value="learned">Orbit Achieved</option>
              <option value="to-learn">Pending Scan</option>
            </select>
          </div>
        </div>

        {/* Graph Render Container */}
        <div 
          ref={containerRef}
          className="flex-1 bg-white/20 dark:bg-zinc-950/40 border border-indigo-500/20 dark:border-cyan-500/25 rounded-xl relative shadow-inner overflow-hidden min-h-[400px] backdrop-blur-sm"
        >
          {/* Background grid representation */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.06)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(6,182,212,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(6,182,212,0.07)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none opacity-60"></div>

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
                <path d="M 0 0 L 10 5 L 0 10 z" fill={isDark ? '#6b21a8' : '#6366f1'} />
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
                <path d="M 0 0 L 10 5 L 0 10 z" fill={isDark ? '#06b6d4' : '#6366f1'} />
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
                  stroke={isLearned ? (isDark ? '#06b6d4' : '#6366f1') : (isDark ? 'rgba(168, 85, 247, 0.25)' : 'rgba(99, 102, 241, 0.3)')}
                  className={`${isLearned ? '' : 'animate-svg-dash'}`}
                  strokeWidth={isLearned ? '2.5' : '1.5'}
                  strokeDasharray={isLearned ? 'none' : '6,6'}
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
                {/* Orbiting Moon indicator */}
                {isSelected && (
                  <span className="absolute w-2.5 h-2.5 bg-indigo-600 dark:bg-cyan-400 rounded-full animate-orbit pointer-events-none z-30" style={{ left: '-5px', top: '-5px' }}></span>
                )}

                <button
                  onClick={() => setSelectedNode(node)}
                  className={`px-md py-2 font-bold text-xs rounded-full border-2 shadow-md cursor-pointer hover:scale-105 transition-all duration-300 flex items-center gap-xs ${
                    isLearned
                      ? 'bg-indigo-600 dark:bg-cyan-600 text-white border-white dark:border-zinc-950 ring-4 ring-indigo-500/10 dark:ring-cyan-500/10 shadow-lg shadow-indigo-600/20 dark:shadow-cyan-500/25'
                      : 'bg-slate-700/65 dark:bg-zinc-800/80 text-slate-200 dark:text-zinc-300 border-white dark:border-zinc-950 ring-4 ring-slate-500/5'
                  } ${isSelected ? 'ring-indigo-600/40 dark:ring-cyan-500/40 ring-[6px] border-indigo-600 dark:border-cyan-400 scale-105' : ''} ${
                    !isHighlighted && (searchTerm || statusFilter !== 'all') ? 'opacity-30 scale-95' : 'opacity-100'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {isLearned ? 'stars' : 'wb_twilight'}
                  </span>
                  {node.name}
                </button>
              </div>
            );
          })}

          {/* Legend indicator */}
          <div className="absolute bottom-md left-md bg-white/50 dark:bg-zinc-900/60 backdrop-blur border border-outline-variant/30 dark:border-zinc-800 rounded-lg p-sm flex items-center gap-md z-30 shadow-md">
            <div className="flex items-center gap-xs text-xs font-bold text-on-surface-variant dark:text-zinc-350">
              <span className="w-3 h-3 rounded-full bg-indigo-600 dark:bg-cyan-600 border border-white dark:border-zinc-900"></span>
              Orbit Achieved
            </div>
            <div className="flex items-center gap-xs text-xs font-bold text-on-surface-variant dark:text-zinc-350">
              <span className="w-3 h-3 rounded-full bg-slate-700 dark:bg-zinc-800 border border-white dark:border-zinc-900"></span>
              Pending Scan
            </div>
          </div>
        </div>
      </div>

      {/* Details Side Panel */}
      {selectedNode && (
        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-surface-variant/30 dark:border-zinc-850 bg-surface/50 dark:bg-zinc-900/80 backdrop-blur-xl p-md md:p-lg flex flex-col gap-md z-20 shrink-0 h-1/2 md:h-full overflow-y-auto animate-in slide-in-from-right-5 duration-300">
          <div className="flex justify-between items-center border-b border-surface-variant/30 dark:border-zinc-800 pb-sm">
            <h3 className="font-bold text-on-surface dark:text-zinc-150 flex items-center gap-xs">
              <span className="material-symbols-outlined text-indigo-600 dark:text-cyan-400 text-xl">satellite_alt</span>
              Sector Star Analyzer
            </h3>
            <button 
              onClick={() => setSelectedNode(null)}
              className="text-on-surface-variant dark:text-zinc-450 hover:text-on-surface dark:hover:text-zinc-200 p-1 rounded-full hover:bg-surface-variant/20 dark:hover:bg-zinc-800/40 transition"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="space-y-sm">
            <span className="text-[10px] text-on-surface-variant dark:text-zinc-450 font-bold uppercase tracking-wider block">STAR NAME</span>
            <h4 className="font-bold text-xl text-on-surface dark:text-zinc-100">{selectedNode.name}</h4>
            <div className="flex items-center gap-sm">
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                selectedNode.status === 'learned' 
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-800/30' 
                  : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800/40 dark:text-zinc-350 dark:border-zinc-700/50'
              }`}>
                {selectedNode.status === 'learned' ? 'Orbit Achieved' : 'Sensor Scan Pending'}
              </span>
            </div>
          </div>

          <div className="border-t border-surface-variant/30 dark:border-zinc-800 pt-md space-y-md flex-grow">
            {/* Market Demand Stats */}
            <div className="space-y-sm bg-surface-variant/10 dark:bg-zinc-800/20 border border-outline-variant/30 dark:border-zinc-850 rounded-lg p-sm shadow-sm">
              <span className="text-[10px] text-on-surface-variant dark:text-zinc-450 font-bold uppercase tracking-wider block">Telemetric Metrics</span>
              <div className="grid grid-cols-2 gap-sm text-center">
                <div className="p-xs bg-white dark:bg-zinc-850 border border-outline-variant/20 dark:border-zinc-800 rounded">
                  <div className="text-sm font-bold text-indigo-600 dark:text-cyan-400">{selectedNode.demandScore || 80}/100</div>
                  <div className="text-[9px] text-on-surface-variant dark:text-zinc-450 font-semibold">Demand Score</div>
                </div>
                <div className="p-xs bg-white dark:bg-zinc-850 border border-outline-variant/20 dark:border-zinc-800 rounded">
                  <div className="text-sm font-bold text-purple-600 dark:text-fuchsia-400">+{selectedNode.growthRate || 12}%</div>
                  <div className="text-[9px] text-on-surface-variant dark:text-zinc-450 font-semibold">Expansion Rate</div>
                </div>
              </div>
            </div>

            {/* Prerequisites */}
            <div className="space-y-sm">
              <span className="text-[10px] text-on-surface-variant dark:text-zinc-450 font-bold uppercase tracking-wider block">Dependencies (Prereqs)</span>
              {selectedNode.prerequisites && selectedNode.prerequisites.length > 0 ? (
                <div className="flex flex-wrap gap-xs">
                  {selectedNode.prerequisites.map(p => (
                    <span key={p} className="px-sm py-0.5 bg-white dark:bg-zinc-850 rounded border border-outline-variant/30 dark:border-zinc-800 text-xs font-semibold text-on-surface-variant dark:text-zinc-400">
                      {p}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-on-surface-variant dark:text-zinc-450 font-semibold">No gravity blockages. Base cluster.</span>
              )}
            </div>

            {/* Dependencies */}
            <div className="space-y-sm">
              <span className="text-[10px] text-on-surface-variant dark:text-zinc-450 font-bold uppercase tracking-wider block">Unlocks Channels</span>
              {selectedNode.dependencies && selectedNode.dependencies.length > 0 ? (
                <div className="flex flex-wrap gap-xs">
                  {selectedNode.dependencies.map(d => (
                    <span key={d} className="px-sm py-0.5 bg-white dark:bg-zinc-850 rounded border border-outline-variant/30 dark:border-zinc-800 text-xs font-semibold text-on-surface-variant dark:text-zinc-400">
                      {d}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-on-surface-variant dark:text-zinc-450 font-semibold">Dead-end system branch.</span>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
