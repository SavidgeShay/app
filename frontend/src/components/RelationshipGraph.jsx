import { useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";

const COLORS = {
  identity: "#FF007F",
  email: "#00F0FF",
  email_inferred: "#0EA5E9",
  phone: "#FFEA00",
  username: "#FF007F",
  social: "#00FF41",
  location: "#A78BFA",
  ca_record: "#F472B6",
};

export default function RelationshipGraph({ graph }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 600, h: 420 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: Math.max(280, r.width), h: Math.max(360, r.height) });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const data = useMemo(
    () => ({
      nodes: (graph?.nodes || []).map((n) => ({ ...n })),
      links: (graph?.links || []).map((l) => ({ ...l })),
    }),
    [graph]
  );

  return (
    <div className="hud-panel hud-panel-pink relative" data-testid="relationship-graph">
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2 border-b border-[#FF007F]/20">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 bg-[#FF007F]" />
          <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
            Relational<span className="text-[#FF007F]">_</span>Map
          </h3>
        </div>
        <span className="text-[10px] font-mono text-[#FF007F]/70 tracking-widest">
          MALTEGO_GRAPH // {data.nodes.length}n / {data.links.length}l
        </span>
      </div>
      <div ref={containerRef} className="w-full h-[420px] relative">
        {data.nodes.length > 0 && (
          <ForceGraph2D
            graphData={data}
            width={size.w}
            height={size.h}
            backgroundColor="rgba(3,3,10,0)"
            linkColor={() => "rgba(0,240,255,0.35)"}
            linkWidth={1}
            nodeRelSize={5}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const label = node.label || node.id;
              const color = COLORS[node.type] || "#00F0FF";
              const r = Math.max(3, (node.size || 10) * 0.35);

              ctx.beginPath();
              ctx.arc(node.x, node.y, r * 1.8, 0, 2 * Math.PI);
              ctx.fillStyle = `${color}22`;
              ctx.fill();

              ctx.beginPath();
              ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
              ctx.fillStyle = color;
              ctx.shadowColor = color;
              ctx.shadowBlur = 10;
              ctx.fill();
              ctx.shadowBlur = 0;

              const fs = 10 / globalScale;
              ctx.font = `${fs}px JetBrains Mono`;
              ctx.fillStyle = "#E2E8F0";
              ctx.textAlign = "center";
              ctx.fillText(label, node.x, node.y + r + fs + 2);
            }}
            cooldownTicks={120}
          />
        )}
        {data.nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-[#64748B] text-xs font-mono">
            // no graph data
          </div>
        )}
      </div>
    </div>
  );
}
