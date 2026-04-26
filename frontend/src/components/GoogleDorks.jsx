import { ArrowSquareOut, MagnifyingGlass } from "@phosphor-icons/react";
import { toast } from "sonner";

export default function GoogleDorks({ dorks = [] }) {
  const copy = async (q) => {
    try {
      await navigator.clipboard.writeText(q);
      toast.success("DORK_COPIED // clipboard");
    } catch {
      toast.error("CLIPBOARD_DENIED");
    }
  };

  return (
    <div className="hud-panel p-4 sm:p-5" data-testid="google-dorks">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#00F0FF]/20">
        <MagnifyingGlass size={18} weight="duotone" className="text-[#00F0FF] glow-cyan" />
        <h3 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base">
          Google<span className="text-[#FF007F]">_</span>Dorks
        </h3>
        <span className="ml-auto text-[10px] font-mono text-[#00F0FF]/70 tracking-widest">
          {dorks.length} PAYLOADS
        </span>
      </div>

      <ul className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
        {dorks.map((d, i) => (
          <li
            key={i}
            data-testid={`dork-row-${i}`}
            className="border border-[#00F0FF]/20 bg-black/30 p-3 hover:border-[#FF007F]/50 transition-colors"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <span className="text-[10px] uppercase tracking-widest font-mono text-[#FF007F]">
                {d.label}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => copy(d.query)}
                  data-testid={`dork-copy-${i}`}
                  className="text-[10px] uppercase tracking-widest border border-[#00F0FF]/40 text-[#00F0FF] px-2 py-0.5 hover:bg-[#00F0FF]/10"
                >
                  COPY
                </button>
                <a
                  href={d.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`dork-launch-${i}`}
                  className="text-[10px] uppercase tracking-widest border border-[#FF007F]/50 text-[#FF007F] px-2 py-0.5 hover:bg-[#FF007F]/10 flex items-center gap-1"
                >
                  RUN <ArrowSquareOut size={10} weight="bold" />
                </a>
              </div>
            </div>
            <code className="text-xs font-mono text-[#00FF41]/90 break-all leading-snug block">
              {d.query}
            </code>
          </li>
        ))}
      </ul>
    </div>
  );
}
