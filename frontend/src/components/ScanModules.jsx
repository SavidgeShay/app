import { Envelope, Bug } from "@phosphor-icons/react";

const threatColor = {
  INFO: "text-[#00F0FF] border-[#00F0FF]/40",
  LOW: "text-[#00FF41] border-[#00FF41]/40",
  MEDIUM: "text-[#FFEA00] border-[#FFEA00]/40",
  HIGH: "text-[#FF2A2A] border-[#FF2A2A]/40",
};

export default function ScanModules({ harvester, spiderfoot }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="hud-panel p-4 sm:p-5" data-testid="harvester-results">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#00F0FF]/20">
          <Envelope size={18} weight="duotone" className="text-[#00F0FF] glow-cyan" />
          <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
            theHarvester
          </h3>
        </div>
        <Block label="EMAILS_INFERRED" items={harvester?.emails || []} />
        <Block label="SUBDOMAINS" items={harvester?.subdomains || []} />
        <Block label="HOSTS" items={harvester?.hosts || []} />
        <div className="mt-3 text-[10px] font-mono text-[#64748B] tracking-widest">
          // sources: {(harvester?.sources_queried || []).join(", ")}
        </div>
      </div>

      <div className="hud-panel p-4 sm:p-5" data-testid="spiderfoot-results">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#FF007F]/20">
          <Bug size={18} weight="duotone" className="text-[#FF007F] glow-pink" />
          <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
            Spiderfoot
          </h3>
          <span className="ml-auto text-[10px] font-mono text-[#FF007F]/70 tracking-widest">
            {(spiderfoot || []).length} EVENTS
          </span>
        </div>
        <ul className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {(spiderfoot || []).map((f, i) => (
            <li key={i} className="border border-[#00F0FF]/15 bg-black/30 p-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-[#00F0FF] tracking-widest">{f.type}</span>
                <span className={`pill ${threatColor[f.threat_level] || threatColor.INFO}`}>
                  {f.threat_level}
                </span>
              </div>
              <div className="text-xs text-[#E2E8F0] font-mono break-all">{f.data}</div>
              <div className="text-[10px] text-[#64748B] font-mono mt-0.5">{f.module}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Block({ label, items }) {
  return (
    <div className="mb-3">
      <div className="text-[10px] font-mono text-[#FF007F]/80 tracking-widest mb-1.5 flex items-center gap-2">
        <span className="w-1 h-3 bg-[#FF007F]" /> {label} ({items.length})
      </div>
      {items.length === 0 ? (
        <div className="text-[11px] text-[#64748B] font-mono pl-3">// no data</div>
      ) : (
        <ul className="space-y-1 pl-3">
          {items.map((it, i) => (
            <li key={i} className="text-xs font-mono text-[#00FF41] break-all">› {it}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
