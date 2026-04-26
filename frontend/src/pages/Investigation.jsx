import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  ArrowLeft, DownloadSimple, FileText, FileCode, User, Calendar, MapPin, At, Phone, IdentificationCard,
} from "@phosphor-icons/react";
import SummaryHUD from "../components/SummaryHUD";
import TerminalLog from "../components/TerminalLog";
import RelationshipGraph from "../components/RelationshipGraph";
import SherlockResults from "../components/SherlockResults";
import GoogleDorks from "../components/GoogleDorks";
import CanadaSources from "../components/CanadaSources";
import ScanModules from "../components/ScanModules";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Investigation() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [streamedLog, setStreamedLog] = useState([]);
  const [logStreaming, setLogStreaming] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/investigations/${id}`)
      .then(({ data }) => setData(data))
      .catch(() => toast.error("INVESTIGATION_NOT_FOUND"))
      .finally(() => setLoading(false));
  }, [id]);

  // Animate the terminal log line by line on mount
  useEffect(() => {
    if (!data?.terminal_log) return;
    setStreamedLog([]);
    setLogStreaming(true);
    let i = 0;
    const iv = setInterval(() => {
      i += 1;
      setStreamedLog(data.terminal_log.slice(0, i));
      if (i >= data.terminal_log.length) {
        clearInterval(iv);
        setLogStreaming(false);
      }
    }, 220);
    return () => clearInterval(iv);
  }, [data]);

  if (loading) {
    return (
      <div className="max-w-[1920px] mx-auto px-4 md:px-6 pt-10 text-center">
        <div className="font-mono text-[#00F0FF] text-sm tracking-widest cursor-blink">
          DECRYPTING_DOSSIER
        </div>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="max-w-[1920px] mx-auto px-4 md:px-6 pt-10 text-center">
        <div className="font-mono text-[#FF2A2A] text-sm tracking-widest">DOSSIER_NOT_FOUND</div>
        <Link to="/" className="hud-btn mt-4 inline-flex" data-testid="back-link">
          <ArrowLeft size={14} weight="bold" /> RETURN
        </Link>
      </div>
    );
  }

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `nexus-osint-${data.id}.json`; a.click();
    URL.revokeObjectURL(url);
    toast.success("JSON_DOSSIER_EXPORTED");
  };

  const downloadMarkdown = () => {
    const t = data.target;
    const md = `# NEXUS-OSINT DOSSIER

**Investigation ID:** ${data.id}
**Compiled:** ${data.created_at}

## Target
- **Name:** ${t.full_name || "—"}
- **Aliases:** ${t.aliases || "—"}
- **Username:** ${t.username || "—"}
- **Email:** ${t.email || "—"}
- **Phone:** ${t.phone || "—"}
- **Birth:** ${t.birth_date || "—"} ${t.birth_hour ?? ""}:${t.birth_minute ?? ""}:${t.birth_second ?? ""}
- **Birth Location:** ${t.birth_location || "—"}
- **Notes:** ${t.additional_notes || "—"}

## Summary
- Platforms scanned: ${data.summary.platforms_scanned}
- Platforms with hits: ${data.summary.platforms_found}
- Emails inferred: ${data.summary.emails_inferred}
- Google dorks: ${data.summary.google_dorks}
- Canadian sources: ${data.summary.canada_sources}
- Risk score: ${data.summary.risk_score}/100

## Sherlock Hits (${data.sherlock_results.filter(r => r.status === "FOUND").length})
${data.sherlock_results.filter(r => r.status === "FOUND").map(r => `- [${r.platform}](${r.url}) (${r.category})`).join("\n")}

## Inferred Emails (theHarvester)
${data.harvester_results.emails.map(e => `- ${e}`).join("\n")}

## Google Dorks
${data.google_dorks.map(d => `- **${d.label}**: \`${d.query}\` — [run](${d.url})`).join("\n")}

## Ontario / Canada Sources
${data.canada_records.map(c => `- [${c.name}](${c.url}) — ${c.description}`).join("\n")}

## Spiderfoot Findings
${data.spiderfoot_findings.map(f => `- **[${f.threat_level}]** ${f.type} (${f.module}): ${f.data}`).join("\n")}
`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `nexus-osint-${data.id}.md`; a.click();
    URL.revokeObjectURL(url);
    toast.success("MARKDOWN_DOSSIER_EXPORTED");
  };

  const t = data.target;

  return (
    <div className="max-w-[1920px] mx-auto px-4 md:px-6 pt-6 space-y-5">
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="hud-btn" data-testid="back-to-target">
          <ArrowLeft size={14} weight="bold" /> NEW_TARGET
        </Link>
        <div className="flex flex-wrap gap-2">
          <button onClick={downloadJson} className="hud-btn" data-testid="export-json">
            <FileCode size={14} weight="bold" /> JSON
          </button>
          <button onClick={downloadMarkdown} className="hud-btn hud-btn-primary" data-testid="export-md">
            <FileText size={14} weight="bold" /> MARKDOWN
            <DownloadSimple size={14} weight="bold" />
          </button>
        </div>
      </div>

      {/* Target identity card */}
      <div className="hud-panel hud-panel-pink p-5 sm:p-6" data-testid="target-card">
        <div className="flex items-center gap-2 mb-3 pb-3 border-b border-[#FF007F]/20">
          <User size={18} weight="duotone" className="text-[#FF007F] glow-pink" />
          <h2 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-lg">
            {t.full_name || t.username || t.email || "UNKNOWN_TARGET"}
          </h2>
          <span className="ml-auto text-[10px] font-mono text-[#FF007F]/70 tracking-widest">
            DOSSIER // {data.id.slice(0, 8).toUpperCase()}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
          <Bit label="USERNAME" icon={<IdentificationCard size={12} weight="bold" />} value={t.username} />
          <Bit label="EMAIL" icon={<At size={12} weight="bold" />} value={t.email} />
          <Bit label="PHONE" icon={<Phone size={12} weight="bold" />} value={t.phone} />
          <Bit label="DOB" icon={<Calendar size={12} weight="bold" />}
            value={t.birth_date ? `${t.birth_date} ${t.birth_hour ?? "??"}:${t.birth_minute ?? "??"}:${t.birth_second ?? "??"}` : null} />
          <Bit label="BIRTH_LOC" icon={<MapPin size={12} weight="bold" />} value={t.birth_location} />
          <Bit label="ALIASES" value={t.aliases} />
        </div>
      </div>

      <SummaryHUD summary={data.summary} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <RelationshipGraph graph={data.graph} />
          <SherlockResults results={data.sherlock_results} />
          <ScanModules harvester={data.harvester_results} spiderfoot={data.spiderfoot_findings} />
        </div>
        <div className="space-y-5">
          <TerminalLog lines={streamedLog} />
          {!logStreaming && (
            <>
              <GoogleDorks dorks={data.google_dorks} />
              <CanadaSources records={data.canada_records} />
            </>
          )}
        </div>
      </div>

      {/* Mobile spillover for dorks/canada when log still streaming */}
      <div className="lg:hidden space-y-5">
        {!logStreaming ? null : (
          <>
            <GoogleDorks dorks={data.google_dorks} />
            <CanadaSources records={data.canada_records} />
          </>
        )}
      </div>
    </div>
  );
}

function Bit({ label, icon, value }) {
  return (
    <div className="border border-[#00F0FF]/15 bg-black/30 p-2.5">
      <div className="text-[9px] font-mono text-[#00F0FF]/70 tracking-widest flex items-center gap-1 mb-1">
        {icon}{label}
      </div>
      <div className="text-xs text-[#E2E8F0] font-mono break-all">
        {value || <span className="text-[#64748B]">—</span>}
      </div>
    </div>
  );
}
