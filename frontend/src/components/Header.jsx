import { Link, useLocation } from "react-router-dom";
import { Crosshair, ClockClockwise, Pulse } from "@phosphor-icons/react";

export default function Header() {
  const { pathname } = useLocation();
  const navItem = (path, label, Icon, testId) => {
    const active = pathname === path || (path === "/" && pathname.startsWith("/investigation"));
    return (
      <Link
        to={path}
        data-testid={testId}
        className={`flex items-center gap-2 px-3 py-1.5 text-xs uppercase tracking-widest border transition-all ${
          active
            ? "border-[#FF007F] text-[#FF007F] bg-[#FF007F]/10 shadow-[0_0_10px_rgba(255,0,127,0.4)]"
            : "border-[#00F0FF]/40 text-[#00F0FF] hover:border-[#00F0FF] hover:bg-[#00F0FF]/10"
        }`}
        style={{
          clipPath: "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
        }}
      >
        <Icon size={14} weight="bold" />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  };

  return (
    <header className="relative z-20 border-b border-[#00F0FF]/20 bg-[#03030A]/80 backdrop-blur-md">
      <div className="max-w-[1920px] mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2 sm:gap-3" data-testid="logo-link">
          <div className="relative w-9 h-9 border border-[#FF007F] flex items-center justify-center animate-pulse-glow"
            style={{ clipPath: "polygon(4px 0, 100% 0, 100% calc(100% - 4px), calc(100% - 4px) 100%, 0 100%, 0 4px)" }}>
            <Crosshair size={20} weight="duotone" className="text-[#FF007F] glow-pink" />
          </div>
          <div className="leading-none">
            <div className="font-display font-black text-base sm:text-xl text-[#E2E8F0] tracking-tight">
              NEXUS<span className="text-[#FF007F] glow-pink">-</span>OSINT
            </div>
            <div className="text-[10px] text-[#00F0FF]/70 font-mono tracking-widest hidden sm:block">
              ONTARIO // CANADA INVESTIGATION CONSOLE
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          {navItem("/", "TARGET", Crosshair, "nav-target")}
          {navItem("/history", "ARCHIVE", ClockClockwise, "nav-history")}
          <div className="hidden md:flex items-center gap-1.5 ml-2 text-[10px] font-mono text-[#00FF41]/80">
            <Pulse size={12} weight="bold" className="animate-pulse" />
            <span>NET//ONLINE</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
