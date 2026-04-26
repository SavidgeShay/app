import { useEffect, useRef } from "react";

export default function TerminalLog({ lines = [] }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines]);

  return (
    <div className="hud-panel p-4 relative" data-testid="terminal-log">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex gap-1.5">
          <span className="w-2 h-2 bg-[#FF2A2A]" />
          <span className="w-2 h-2 bg-[#FFEA00]" />
          <span className="w-2 h-2 bg-[#00FF41]" />
        </div>
        <span className="text-[10px] font-mono text-[#00F0FF]/70 tracking-widest ml-2">
          /var/log/nexus-osint.log
        </span>
        <span className="ml-auto text-[10px] font-mono text-[#00FF41] flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-[#00FF41] animate-pulse" /> LIVE
        </span>
      </div>
      <div
        ref={ref}
        className="bg-black/70 p-3 max-h-[280px] overflow-y-auto border border-[#00F0FF]/15"
      >
        {lines.map((l, i) => (
          <div key={i} className={`term-line term-${l.level}`}>
            <span className="text-[#64748B]">[{String(i).padStart(3, "0")}]</span>{" "}
            <span>{l.msg}</span>
          </div>
        ))}
        <div className="term-line term-INFO cursor-blink">
          <span className="text-[#64748B]">[{String(lines.length).padStart(3, "0")}]</span>{" "}
          <span className="text-[#FF007F]">root@nexus:~$</span>
        </div>
      </div>
    </div>
  );
}
