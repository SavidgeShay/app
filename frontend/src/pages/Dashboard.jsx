import TargetForm from "../components/TargetForm";
import { Crosshair, Pulse, ShieldCheck, Globe, Bug } from "@phosphor-icons/react";

export default function Dashboard() {
  return (
    <div className="max-w-[1920px] mx-auto px-4 md:px-6 pt-6">
      {/* Hero strip */}
      <section className="mb-6">
        <div className="hud-panel hud-panel-pink p-5 sm:p-7 relative overflow-hidden" data-testid="hero-panel">
          <div className="scan-bar" />
          <div className="grid md:grid-cols-3 gap-5 items-center">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-2">
                <Pulse size={14} weight="bold" className="text-[#00FF41] animate-pulse" />
                <span className="text-[10px] font-mono text-[#00FF41] tracking-widest">SYSTEM_ACTIVE</span>
                <span className="text-[10px] font-mono text-[#64748B] tracking-widest">// VER 2.6.4</span>
              </div>
              <h1 className="font-display font-black tracking-tight text-3xl sm:text-5xl lg:text-6xl text-[#E2E8F0] uppercase leading-[0.95]">
                Surface <span className="text-[#FF007F] glow-pink">every</span><br />
                shadow they<br />
                left <span className="text-[#00F0FF] glow-cyan">behind</span>.
              </h1>
              <p className="mt-4 text-xs sm:text-sm font-mono text-[#00F0FF]/70 leading-relaxed max-w-xl">
                NEXUS-OSINT chains <span className="text-[#FF007F]">Sherlock</span>,
                <span className="text-[#FF007F]"> theHarvester</span>,
                <span className="text-[#FF007F]"> Spiderfoot</span> &
                <span className="text-[#FF007F]"> Maltego</span>-style relational mapping —
                cross-referenced against curated Ontario / Canada records (CanLII, OPP, RCMP,
                FINTRAC, OSC, Land Registry, start.me/CANADIAN-OSINT). One target. One dossier.
              </p>
              <div className="mt-5 flex flex-wrap gap-3 text-[10px] font-mono">
                <Tag icon={<Globe size={12} weight="bold" />}>36 SOCIAL PLATFORMS</Tag>
                <Tag icon={<Crosshair size={12} weight="bold" />}>14 GOOGLE DORKS</Tag>
                <Tag icon={<Bug size={12} weight="bold" />}>16 SPIDERFOOT MODULES</Tag>
                <Tag icon={<ShieldCheck size={12} weight="bold" />}>15 ONTARIO SOURCES</Tag>
              </div>
            </div>

            <div className="hidden md:block relative">
              <div
                className="aspect-square w-full max-w-[260px] mx-auto border border-[#FF007F]/40 relative overflow-hidden"
                style={{ clipPath: "polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)" }}
              >
                <img
                  src="https://images.pexels.com/photos/5380610/pexels-photo-5380610.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                  alt="Operative"
                  className="w-full h-full object-cover opacity-70 grayscale contrast-125"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#FF007F]/30 via-transparent to-[#00F0FF]/20 mix-blend-screen" />
                <div className="absolute bottom-2 left-2 right-2 text-[10px] font-mono text-[#00F0FF] tracking-widest">
                  // OPERATOR_ID :: ANON_42<br />
                  // CLEARANCE :: TIER_3
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <TargetForm />
        </div>
        <aside className="space-y-5">
          <Manifesto />
          <Workflow />
        </aside>
      </section>
    </div>
  );
}

function Tag({ icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-1 border border-[#00F0FF]/30 text-[#00F0FF] tracking-widest uppercase">
      {icon}
      {children}
    </span>
  );
}

function Manifesto() {
  return (
    <div className="hud-panel p-5">
      <div className="text-[10px] font-mono text-[#FF007F]/80 tracking-widest mb-2">// MANIFESTO</div>
      <p className="text-xs font-mono text-[#E2E8F0] leading-relaxed">
        Built on the principle that <span className="text-[#FF007F]">public is public</span>.
        We surface what's already exposed — we never bypass authentication, breach a system,
        or scrape behind logins. Use this for legitimate <span className="text-[#00F0FF]">background research</span>,
        <span className="text-[#00F0FF]"> threat intel</span>, and <span className="text-[#00F0FF]">due diligence</span>.
      </p>
    </div>
  );
}

function Workflow() {
  const steps = [
    { n: "01", title: "INTAKE", body: "Provide target identity coordinates — name, username, email, birth chrono-data." },
    { n: "02", title: "EXECUTE", body: "Engine fans out across 36 platforms, generates dorks, queries Canadian indexes." },
    { n: "03", title: "REVIEW", body: "Maltego-style graph + categorized findings. Export dossier as JSON or Markdown." },
  ];
  return (
    <div className="hud-panel p-5">
      <div className="text-[10px] font-mono text-[#00F0FF]/80 tracking-widest mb-3">// PROTOCOL</div>
      <ol className="space-y-3">
        {steps.map((s) => (
          <li key={s.n} className="flex gap-3">
            <div className="font-display font-black text-2xl text-[#FF007F] glow-pink leading-none">{s.n}</div>
            <div>
              <div className="text-xs font-mono text-[#E2E8F0] font-bold tracking-widest uppercase">{s.title}</div>
              <div className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{s.body}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
