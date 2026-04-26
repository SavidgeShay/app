import { CheckCircle, XCircle, Globe, ArrowSquareOut } from "@phosphor-icons/react";
import { useState } from "react";

export default function SherlockResults({ results = [] }) {
  const [filter, setFilter] = useState("found"); // found | all
  const found = results.filter((r) => r.status === "FOUND");
  const list = filter === "found" ? found : results;

  return (
    <div className="hud-panel p-4 sm:p-5" data-testid="sherlock-results">
      <div className="flex items-start sm:items-center flex-col sm:flex-row gap-3 mb-4 pb-3 border-b border-[#00F0FF]/20">
        <div className="flex items-center gap-2">
          <Globe size={18} weight="duotone" className="text-[#00F0FF] glow-cyan" />
          <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
            Sherlock<span className="text-[#FF007F]">_</span>Sweep
          </h3>
        </div>
        <div className="text-[10px] font-mono text-[#00F0FF]/70 tracking-widest">
          {found.length}/{results.length} HITS
        </div>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setFilter("found")}
            data-testid="filter-found"
            className={`text-[10px] px-2 py-1 border tracking-widest uppercase ${
              filter === "found"
                ? "border-[#FF007F] text-[#FF007F] bg-[#FF007F]/10"
                : "border-[#00F0FF]/30 text-[#00F0FF]/70"
            }`}
          >Hits</button>
          <button
            onClick={() => setFilter("all")}
            data-testid="filter-all"
            className={`text-[10px] px-2 py-1 border tracking-widest uppercase ${
              filter === "all"
                ? "border-[#FF007F] text-[#FF007F] bg-[#FF007F]/10"
                : "border-[#00F0FF]/30 text-[#00F0FF]/70"
            }`}
          >All</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[420px] overflow-y-auto pr-1">
        {list.map((r, i) => (
          <a
            key={i}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            data-testid={`sherlock-row-${i}`}
            className={`group flex items-center justify-between gap-2 px-3 py-2 border transition-all ${
              r.status === "FOUND"
                ? "border-[#00FF41]/30 bg-[#00FF41]/5 hover:border-[#00FF41] hover:bg-[#00FF41]/10"
                : "border-[#64748B]/20 bg-black/30 hover:border-[#FF2A2A]/30 opacity-60 hover:opacity-100"
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                {r.status === "FOUND" ? (
                  <CheckCircle size={12} weight="fill" className="text-[#00FF41]" />
                ) : (
                  <XCircle size={12} weight="fill" className="text-[#64748B]" />
                )}
                <span className="text-xs font-mono text-[#E2E8F0] truncate">{r.platform}</span>
              </div>
              <div className="text-[9px] font-mono text-[#00F0FF]/50 tracking-widest uppercase mt-0.5">
                {r.category} // {r.response_time_ms}ms
              </div>
            </div>
            <ArrowSquareOut
              size={12}
              weight="bold"
              className="text-[#00F0FF]/50 group-hover:text-[#FF007F] flex-shrink-0"
            />
          </a>
        ))}
      </div>
    </div>
  );
}
