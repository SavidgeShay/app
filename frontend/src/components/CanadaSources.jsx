import * as Phosphor from "@phosphor-icons/react";
import { ArrowSquareOut, MapPinLine } from "@phosphor-icons/react";

export default function CanadaSources({ records = [] }) {
  const grouped = records.reduce((acc, r) => {
    (acc[r.category] = acc[r.category] || []).push(r);
    return acc;
  }, {});

  return (
    <div className="hud-panel p-4 sm:p-5" data-testid="canada-sources">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#FF007F]/20">
        <MapPinLine size={18} weight="duotone" className="text-[#FF007F] glow-pink" />
        <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
          Ontario<span className="text-[#FF007F]">_</span>Records
        </h3>
        <span className="ml-auto text-[10px] font-mono text-[#FF007F]/70 tracking-widest">
          🍁 CA-ON // {records.length} SOURCES
        </span>
      </div>

      <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
        {Object.entries(grouped).map(([cat, items]) => (
          <div key={cat}>
            <div className="text-[10px] font-mono text-[#00F0FF]/80 tracking-widest mb-2 flex items-center gap-2">
              <span className="w-1 h-3 bg-[#00F0FF]" /> {cat}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {items.map((r, i) => {
                const Icon = Phosphor[r.icon] || Phosphor.Globe;
                return (
                  <a
                    key={i}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`canada-source-${cat}-${i}`}
                    className="group flex items-start gap-2.5 p-2.5 border border-[#00F0FF]/20 bg-black/30 hover:border-[#FF007F]/60 hover:bg-[#FF007F]/5 transition-colors"
                  >
                    <Icon size={18} weight="duotone" className="text-[#00F0FF] group-hover:text-[#FF007F] flex-shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-xs font-mono text-[#E2E8F0] truncate">
                        {r.name}
                        <ArrowSquareOut size={10} weight="bold" className="text-[#00F0FF]/50 group-hover:text-[#FF007F]" />
                      </div>
                      <div className="text-[10px] text-[#64748B] mt-0.5 leading-snug">
                        {r.description}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
