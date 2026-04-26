import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Crosshair, User, At, Phone, IdentificationCard, MapPin,
  Calendar, Clock, ArrowRight, Terminal,
} from "@phosphor-icons/react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function TargetForm() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    aliases: "",
    email: "",
    phone: "",
    username: "",
    birth_date: "",
    birth_hour: "",
    birth_minute: "",
    birth_second: "",
    birth_location: "",
    additional_notes: "",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name && !form.username && !form.email) {
      toast.error("INSUFFICIENT_TARGET_DATA :: provide name, username, or email");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        birth_hour: form.birth_hour === "" ? null : Number(form.birth_hour),
        birth_minute: form.birth_minute === "" ? null : Number(form.birth_minute),
        birth_second: form.birth_second === "" ? null : Number(form.birth_second),
      };
      const { data } = await axios.post(`${API}/investigate`, payload);
      toast.success(`DOSSIER COMPILED :: ${data.summary.platforms_found}/${data.summary.platforms_scanned} HITS`);
      navigate(`/investigation/${data.id}`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "SCAN_FAILED :: connection refused");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="hud-panel p-5 sm:p-7 relative" data-testid="target-form">
      <div className="scan-bar" />
      <div className="flex items-center gap-2 mb-5 pb-3 border-b border-[#00F0FF]/20">
        <Terminal size={20} weight="duotone" className="text-[#FF007F] glow-pink" />
        <h2 className="font-display font-black text-lg sm:text-xl text-[#E2E8F0] tracking-tight uppercase">
          Target<span className="text-[#FF007F]">_</span>Acquisition
        </h2>
        <span className="ml-auto text-[10px] font-mono text-[#00F0FF]/60 tracking-widest">[01/03] INTAKE</span>
      </div>

      <p className="text-[11px] sm:text-xs font-mono text-[#00F0FF]/70 mb-6 leading-relaxed">
        // Provide as much precise data as the subject can recall. Empty fields are acceptable —
        the engine will infer permutations across <span className="text-[#FF007F]">Sherlock</span>,
        <span className="text-[#FF007F]"> theHarvester</span>, <span className="text-[#FF007F]">Spiderfoot</span>,
        and <span className="text-[#FF007F]">Maltego</span>-style relational mapping.
      </p>

      {/* Identity */}
      <Section title="IDENTITY">
        <Field label="Full Name" icon={<User size={14} weight="bold" />}>
          <input data-testid="input-full-name" className="hud-input" value={form.full_name}
            onChange={set("full_name")} placeholder="Jane M. Doe" />
        </Field>
        <Field label="Aliases / Handles">
          <input data-testid="input-aliases" className="hud-input" value={form.aliases}
            onChange={set("aliases")} placeholder="separated, by, commas" />
        </Field>
        <Field label="Primary Username" icon={<IdentificationCard size={14} weight="bold" />}>
          <input data-testid="input-username" className="hud-input" value={form.username}
            onChange={set("username")} placeholder="jdoe_42" />
        </Field>
      </Section>

      {/* Contact */}
      <Section title="CONTACT">
        <Field label="Email Address" icon={<At size={14} weight="bold" />}>
          <input data-testid="input-email" className="hud-input" type="email" value={form.email}
            onChange={set("email")} placeholder="target@domain.ca" />
        </Field>
        <Field label="Phone Number" icon={<Phone size={14} weight="bold" />}>
          <input data-testid="input-phone" className="hud-input" value={form.phone}
            onChange={set("phone")} placeholder="+1 416 555 0199" />
        </Field>
      </Section>

      {/* Birth coordinates */}
      <Section title="CHRONO_COORDINATES">
        <Field label="Date of Birth" icon={<Calendar size={14} weight="bold" />}>
          <input data-testid="input-birth-date" className="hud-input" type="date" value={form.birth_date}
            onChange={set("birth_date")} />
        </Field>
        <Field label="Birth Location" icon={<MapPin size={14} weight="bold" />}>
          <input data-testid="input-birth-location" className="hud-input" value={form.birth_location}
            onChange={set("birth_location")} placeholder="Toronto, Ontario, Canada" />
        </Field>
        <div className="grid grid-cols-3 gap-3 col-span-1 md:col-span-2">
          <Field label="Hour (HH)" icon={<Clock size={14} weight="bold" />}>
            <input data-testid="input-birth-hour" className="hud-input" type="number" min="0" max="23"
              value={form.birth_hour} onChange={set("birth_hour")} placeholder="00-23" />
          </Field>
          <Field label="Minute (MM)">
            <input data-testid="input-birth-minute" className="hud-input" type="number" min="0" max="59"
              value={form.birth_minute} onChange={set("birth_minute")} placeholder="00-59" />
          </Field>
          <Field label="Second (SS)">
            <input data-testid="input-birth-second" className="hud-input" type="number" min="0" max="59"
              value={form.birth_second} onChange={set("birth_second")} placeholder="00-59" />
          </Field>
        </div>
      </Section>

      {/* Notes */}
      <div className="mb-6">
        <label className="hud-label">Additional Intel</label>
        <textarea
          data-testid="input-notes"
          className="hud-input min-h-[80px] resize-y"
          value={form.additional_notes}
          onChange={set("additional_notes")}
          placeholder="// known affiliations, previous addresses, known associates, employers..."
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#00F0FF]/20">
        <p className="text-[10px] font-mono text-[#64748B] tracking-wider">
          // Engine: Sherlock+theHarvester+Spiderfoot+Maltego // Region: ON-CA
        </p>
        <button
          type="submit"
          disabled={submitting}
          data-testid="btn-execute-scan"
          className="hud-btn hud-btn-primary"
        >
          {submitting ? (
            <>
              <Crosshair size={14} weight="bold" className="animate-spin" />
              SCANNING...
            </>
          ) : (
            <>
              EXECUTE SCAN
              <ArrowRight size={14} weight="bold" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <div className="text-[10px] font-mono text-[#FF007F]/80 tracking-widest mb-3 flex items-center gap-2">
        <span className="w-1 h-3 bg-[#FF007F]" /> {title}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">{children}</div>
    </div>
  );
}

function Field({ label, icon, children }) {
  return (
    <div>
      <label className="hud-label flex items-center gap-1.5">
        {icon}
        <span>{label}</span>
      </label>
      {children}
    </div>
  );
}
