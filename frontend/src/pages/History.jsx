import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { ArrowSquareOut, Trash, Crosshair, ClockClockwise } from "@phosphor-icons/react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function History() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    axios
      .get(`${API}/investigations`)
      .then(({ data }) => setItems(data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const remove = async (id) => {
    try {
      await axios.delete(`${API}/investigations/${id}`);
      setItems((arr) => arr.filter((i) => i.id !== id));
      toast.success("DOSSIER_PURGED");
    } catch {
      toast.error("PURGE_FAILED");
    }
  };

  return (
    <div className="max-w-[1920px] mx-auto px-4 md:px-6 pt-6">
      <div className="hud-panel p-5 sm:p-6 mb-5">
        <div className="flex items-center gap-2 mb-2">
          <ClockClockwise size={20} weight="duotone" className="text-[#00F0FF] glow-cyan" />
          <h1 className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-2xl">
            Archive<span className="text-[#FF007F]">_</span>Vault
          </h1>
          <span className="ml-auto text-[10px] font-mono text-[#00F0FF]/70 tracking-widest">
            {items.length} DOSSIERS
          </span>
        </div>
        <p className="text-xs font-mono text-[#00F0FF]/70">
          // historical investigations indexed by timestamp
        </p>
      </div>

      {loading && (
        <div className="text-center font-mono text-[#00F0FF] text-sm tracking-widest cursor-blink">
          LOADING_VAULT
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="hud-panel p-10 text-center">
          <div className="font-mono text-[#64748B] text-sm tracking-widest mb-4">
            // VAULT EMPTY — no investigations on file
          </div>
          <Link to="/" className="hud-btn hud-btn-primary inline-flex" data-testid="empty-cta">
            <Crosshair size={14} weight="bold" /> ACQUIRE_TARGET
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="history-grid">
        {items.map((inv) => (
          <div
            key={inv.id}
            className="hud-panel p-4 sm:p-5 group hover:hud-panel-pink transition-all"
            data-testid={`history-item-${inv.id}`}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-[#00F0FF]/60 tracking-widest mb-0.5">
                  {new Date(inv.created_at).toLocaleString()}
                </div>
                <div className="font-display font-black uppercase tracking-tight text-[#E2E8F0] text-base truncate">
                  {inv.target.full_name || inv.target.username || inv.target.email || "UNKNOWN"}
                </div>
                {inv.target.birth_location && (
                  <div className="text-xs font-mono text-[#FF007F]/80 mt-0.5 truncate">
                    📍 {inv.target.birth_location}
                  </div>
                )}
              </div>
              <button
                onClick={() => remove(inv.id)}
                data-testid={`delete-${inv.id}`}
                className="text-[#FF2A2A] border border-[#FF2A2A]/40 px-2 py-1 text-[10px] uppercase tracking-widest hover:bg-[#FF2A2A]/10 flex items-center gap-1"
              >
                <Trash size={12} weight="bold" /> PURGE
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-3 text-[10px] font-mono">
              <Stat label="HITS" value={`${inv.summary.platforms_found}/${inv.summary.platforms_scanned}`} color="#FF007F" />
              <Stat label="EMAILS" value={inv.summary.emails_inferred} color="#00F0FF" />
              <Stat label="RISK" value={`${inv.summary.risk_score}/100`} color="#00FF41" />
            </div>

            <Link
              to={`/investigation/${inv.id}`}
              data-testid={`view-${inv.id}`}
              className="hud-btn w-full justify-center"
            >
              VIEW_DOSSIER <ArrowSquareOut size={12} weight="bold" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <div className="border p-2" style={{ borderColor: `${color}40` }}>
      <div className="text-[9px] tracking-widest" style={{ color: `${color}aa` }}>{label}</div>
      <div className="font-display font-black text-base" style={{ color, textShadow: `0 0 6px ${color}66` }}>
        {value}
      </div>
    </div>
  );
}
