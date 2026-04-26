import { Crosshair, TrendUp, Network, Database, Warning } from "@phosphor-icons/react";

export default function SummaryHUD({ summary }) {
  if (!summary) return null;
  const stats = [
    { label: "PLATFORMS_HIT", value: `${summary.platforms_found}/${summary.platforms_scanned}`, icon: Crosshair, color: "#FF007F" },
    { label: "EMAILS_INFERRED", value: summary.emails_inferred, icon: Database, color: "#00F0FF" },
    { label: "GOOGLE_DORKS", value: summary.google_dorks, icon: Network, color: "#00FF41" },
    { label: "CA_SOURCES", value: summary.canada_sources, icon: Network, color: "#FFEA00" },
    { label: "SPIDERFOOT_EV", value: summary.spiderfoot_events, icon: Warning, color: "#FF2A2A" },
    { label: "RISK_SCORE", value: `${summary.risk_score}/100`, icon: TrendUp, color: "#FF007F" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3" data-testid="summary-hud">
      {stats.map(({ label, value, icon: Icon, color }) => (
        <div
          key={label}
          className="hud-panel p-3 sm:p-4 relative"
          style={{ borderColor: `${color}40` }}
        >
          <div className="flex items-center justify-between mb-2">
            <Icon size={16} weight="duotone" style={{ color }} />
            <span className="text-[9px] font-mono tracking-widest" style={{ color: `${color}aa` }}>
              {label}
            </span>
          </div>
          <div
            className="font-display font-black text-2xl sm:text-3xl tracking-tight"
            style={{ color, textShadow: `0 0 8px ${color}80` }}
          >
            {value}
          </div>
        </div>
      ))}
    </div>
  );
}
