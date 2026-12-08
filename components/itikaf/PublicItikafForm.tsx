"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Loader2, Upload } from "lucide-react";
import { ItikafRegistration, ItikafSeason } from "@/lib/services/itikaf";
import { ItikafExecutiveCard } from "./ItikafExecutiveCard";
import { downloadItikafCardPdf } from "@/lib/itikaf-card-pdf";
import { getEstates, getSubRegions, ITIKAF_LOCATIONS, OTHER_ESTATE_OPTION } from "@/lib/itikaf-locations";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_RENDER_API_URL || process.env.RENDER_API_URL || "https://donations-api.jamiamosque.co.ke").replace(/\/$/, "");
const REGION_NAMES = Object.keys(ITIKAF_LOCATIONS);
const RELATIONS = ["Spouse", "Parent", "Brother / Sister", "Son / Daughter", "Relative / Guardian", "Friend"];
const MEDICALS = ["None", "Diabetes", "Hypertension", "Asthma", "Allergies", "Heart Condition"];

export function PublicItikafForm() {
  const [seasons, setSeasons] = useState<ItikafSeason[]>([]);
  const [seasonId, setSeasonId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pass, setPass] = useState<ItikafRegistration | null>(null);

  const [fullName, setFullName] = useState(""), [idNo, setIdNo] = useState(""), [phone, setPhone] = useState("");
  const [region, setRegion] = useState(REGION_NAMES[0]);
  const [subRegion, setSubRegion] = useState(getSubRegions(REGION_NAMES[0])[0]);
  const [estate, setEstate] = useState(getEstates(REGION_NAMES[0], getSubRegions(REGION_NAMES[0])[0])[0]);
  const [customArea, setCustomArea] = useState("");
  const [nokName, setNokName] = useState(""), [relation, setRelation] = useState(RELATIONS[0]), [nokPhone, setNokPhone] = useState("");
  const [medical, setMedical] = useState("None");
  const [passportFile, setPassportFile] = useState<File | null>(null), [idFile, setIdFile] = useState<File | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/v1/itikaf/seasons/?open_only=true`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ItikafSeason[]) => { setSeasons(list); if (list.length) setSeasonId(list[0].id); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedArea = estate === OTHER_ESTATE_OPTION
      ? (customArea.trim() ? `${subRegion} — ${customArea.trim()}` : "")
      : `${subRegion} — ${estate}`;
    if (!fullName.trim() || !idNo.trim() || !phone.trim() || !resolvedArea || !nokName.trim() || !nokPhone.trim() || !passportFile || !idFile) {
      setErr("Please fill all required fields and upload both Passport Photo and ID/Passport copy.");
      return;
    }
    setErr(null); setSubmitting(true);
    try {
      const active = seasons.find((s) => s.id === seasonId) || seasons[0];
      const fd = new FormData();
      if (active) { fd.append("season_id", String(active.id)); fd.append("season_label", active.season_label); }
      fd.append("full_name", fullName.trim()); fd.append("id_number", idNo.trim()); fd.append("phone_number", phone.trim());
      fd.append("residential_area", resolvedArea); fd.append("next_of_kin_name", `${nokName.trim()} (${relation})`);
      fd.append("next_of_kin_phone", nokPhone.trim()); fd.append("medical_condition", medical.trim() || "None");
      fd.append("passport_photo", passportFile); fd.append("id_document", idFile);
      const res = await fetch(`${API_BASE}/api/v1/itikaf/register/`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Registration failed");
      setPass(data);
    } catch (ex: any) { setErr(ex?.message || "Unable to submit registration."); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="py-16 text-center text-sm text-gray-500 flex flex-col items-center gap-2"><Loader2 className="w-6 h-6 animate-spin text-teal-700" /> Loading Jamia Mosque Itikaf portal...</div>;
  if (pass) return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> Registration submitted! Save your Executive Pass below.</div>
      <ItikafExecutiveCard reg={pass} />
      <button onClick={() => downloadItikafCardPdf(pass)} className="w-full py-3.5 rounded-xl bg-[#C99335] text-[#062E2B] text-sm font-extrabold inline-flex items-center justify-center gap-2 hover:opacity-95"><CreditCard className="w-4 h-4" /> Download Executive Pass (PDF)</button>
    </div>
  );
  if (!seasons.length) return <div className="max-w-lg mx-auto bg-white p-10 rounded-3xl border border-gray-200 text-center space-y-2"><h2 className="text-lg font-extrabold text-gray-900">Itikaf Registration Closed</h2><p className="text-xs text-gray-500">No Itikaf year is currently open. Please check back next Ramadan.</p></div>;

  const cls = "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-teal-700";
  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-[#062E2B] to-[#0F766E] p-6 text-white flex items-center gap-4 border-b-2 border-[#C99335]">
        <img src="/logo.png" alt="Jamia Mosque" className="w-14 h-14 rounded-2xl bg-white p-1.5 object-contain" />
        <div>
          <div className="text-[10px] font-bold tracking-widest text-[#C99335] uppercase">Jamia Mosque Committee • Nairobi</div>
          <h1 className="text-xl sm:text-2xl font-extrabold">Itikaf Connect Registration</h1>
          <p className="text-xs text-teal-100">Official Last 10 Nights Spiritual Retreat Portal</p>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {seasons.length > 1 && (
          <div className="flex flex-wrap gap-2">{seasons.map((s) => <button type="button" key={s.id} onClick={() => setSeasonId(s.id)} className={`px-4 py-2 rounded-xl text-xs font-bold border ${seasonId === s.id ? "bg-[#062E2B] text-white border-[#062E2B]" : "bg-gray-50 text-gray-700 border-gray-200"}`}>{s.title}</button>)}</div>
        )}
        {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{err}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div><label className="text-xs font-bold text-gray-700">Full Name *</label><input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Abdullahi Hassan" className={`${cls} mt-1`} /></div>
          <div><label className="text-xs font-bold text-gray-700">National ID / Passport No *</label><input value={idNo} onChange={(e) => setIdNo(e.target.value)} placeholder="ID or Passport number" className={`${cls} mt-1`} /></div>
          <div><label className="text-xs font-bold text-gray-700">Mobile Number *</label><input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0712 345 678" className={`${cls} mt-1`} /></div>
          <div><label className="text-xs font-bold text-gray-700">Region *</label><select value={region} onChange={(e) => { const r = e.target.value; const sr = getSubRegions(r)[0]; setRegion(r); setSubRegion(sr); setEstate(getEstates(r, sr)[0]); }} className={`${cls} mt-1`}>{REGION_NAMES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
          <div><label className="text-xs font-bold text-gray-700">Sub-Region / Area *</label><select value={subRegion} onChange={(e) => { const sr = e.target.value; setSubRegion(sr); setEstate(getEstates(region, sr)[0]); }} className={`${cls} mt-1`}>{getSubRegions(region).map((sr) => <option key={sr} value={sr}>{sr}</option>)}</select></div>
          <div><label className="text-xs font-bold text-gray-700">Estate / Sub-Estate *</label><select value={estate} onChange={(e) => setEstate(e.target.value)} className={`${cls} mt-1`}>{getEstates(region, subRegion).map((es) => <option key={es} value={es}>{es}</option>)}</select></div>
          {estate === OTHER_ESTATE_OPTION && <div className="sm:col-span-2"><label className="text-xs font-bold text-gray-700">Specify Estate / Court *</label><input value={customArea} onChange={(e) => setCustomArea(e.target.value)} placeholder="Enter estate name" className={`${cls} mt-1`} /></div>}
          <div><label className="text-xs font-bold text-gray-700">Next of Kin Name *</label><input value={nokName} onChange={(e) => setNokName(e.target.value)} placeholder="Emergency contact name" className={`${cls} mt-1`} /></div>
          <div><label className="text-xs font-bold text-gray-700">Relationship *</label><select value={relation} onChange={(e) => setRelation(e.target.value)} className={`${cls} mt-1`}>{RELATIONS.map((r) => <option key={r} value={r}>{r}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="text-xs font-bold text-gray-700">Next of Kin Phone *</label><input value={nokPhone} onChange={(e) => setNokPhone(e.target.value)} placeholder="0722 000 111" className={`${cls} mt-1`} /></div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-700">Medical Condition / History *</label>
          <input value={medical} onChange={(e) => setMedical(e.target.value)} className={cls} />
          <div className="flex flex-wrap gap-1.5">{MEDICALS.map((m) => <button type="button" key={m} onClick={() => setMedical(m === "None" || !medical || medical === "None" ? m : medical.includes(m) ? medical : `${medical}, ${m}`)} className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100">{m}</button>)}</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {([["Passport Size Photo *", passportFile, setPassportFile], ["Copy of National ID / Passport *", idFile, setIdFile]] as const).map(([lbl, file, setter]) => (
            <label key={lbl} className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-gray-200 hover:border-teal-600 cursor-pointer bg-gray-50 text-center">
              <Upload className="w-5 h-5 text-teal-700" />
              <span className="text-xs font-bold text-gray-800">{lbl}</span>
              <span className="text-[11px] text-teal-700 truncate max-w-full">{file ? file.name : "Click to upload image"}</span>
              <input type="file" accept="image/*" className="hidden" onChange={(e) => setter(e.target.files?.[0] || null)} />
            </label>
          ))}
        </div>

        <button type="submit" disabled={submitting} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#062E2B] to-[#0F766E] text-white text-sm font-extrabold hover:opacity-95 disabled:opacity-50 inline-flex items-center justify-center gap-2">
          {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting Application...</> : "Submit Executive Itikaf Registration"}
        </button>
      </div>
    </form>
  );
}
