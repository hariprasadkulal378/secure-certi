import { useState } from "react";
import api from "../api/client";

const defaultForm = {
  studentName: "",
  studentEmail: "",
  usn: "",
  course: "",
  eventName: "",
  certificateType: "event-participation",
  templateUsed: "emerald-gold",
  eventDate: "",
  expiryDate: ""
};

const themeCards = [
  { id: "emerald-gold", label: "Emerald + Gold", swatch: "from-emerald-700 via-emerald-600 to-amber-500" },
  { id: "royal-blue-silver", label: "Royal Blue + Silver", swatch: "from-blue-800 via-blue-600 to-slate-400" },
  { id: "maroon-gold", label: "Maroon + Gold", swatch: "from-rose-900 via-rose-700 to-amber-600" }
];

const GenerateCertificatePage = () => {
  const [form, setForm] = useState(defaultForm);
  const [signature, setSignature] = useState(null);
  const [previewPath, setPreviewPath] = useState("");
  const [generatedPdfPath, setGeneratedPdfPath] = useState("");
  const [generatedCertificateId, setGeneratedCertificateId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const toFormData = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => value && fd.append(key, value));
    if (signature) fd.append("signature", signature);
    return fd;
  };

  const preview = async () => {
    setError("");
    try {
      const { data } = await api.post("/certificates/preview", toFormData());
      setPreviewPath(data.previewPdfPath);
    } catch (err) {
      const payload = err?.response?.data;
      const validation = payload?.errors?.map((e) => `${e.field}: ${e.message}`).join(", ");
      setError(validation || payload?.message || "Preview failed");
    }
  };

  const generate = async () => {
    setError("");
    setMessage("");
    setGeneratedPdfPath("");
    try {
      const { data } = await api.post("/certificates", toFormData());
      setMessage(`Generated: ${data.certificateId}`);
      setGeneratedPdfPath(data.pdfPath || "");
      setPreviewPath(data.pdfPath || "");
      setGeneratedCertificateId(data.certificateId || "");
      setForm(defaultForm);
      setSignature(null);
    } catch (err) {
      const payload = err?.response?.data;
      const validation = payload?.errors?.map((e) => `${e.field}: ${e.message}`).join(", ");
      setError(validation || payload?.message || "Certificate generation failed");
    }
  };

  const sendGeneratedByEmail = async () => {
    if (!generatedCertificateId) return;
    setError("");
    try {
      const { data } = await api.post(`/certificates/${generatedCertificateId}/share`);
      setMessage(data.message || "Certificate emailed successfully");
    } catch (err) {
      setError(err?.response?.data?.message || "Email sending failed");
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1.2fr_1fr]">
      <div className="fade-in space-y-4">
        <h1 className="title-premium">Generate Certificate</h1>
        <div className="surface grid gap-3 p-6 md:grid-cols-2">
          <input className="input-premium" name="studentName" value={form.studentName} onChange={onChange} placeholder="Student Name" />
          <input className="input-premium" name="studentEmail" value={form.studentEmail} onChange={onChange} placeholder="Student Email" />
          <input className="input-premium" name="usn" value={form.usn} onChange={onChange} placeholder="USN" />
          <input className="input-premium" name="course" value={form.course} onChange={onChange} placeholder="Course" />
          <input className="input-premium" name="eventName" value={form.eventName} onChange={onChange} placeholder="Event Name" />
          <select className="input-premium" name="certificateType" value={form.certificateType} onChange={onChange}>
            <option value="event-participation">Event Participation</option>
            <option value="internship">Internship</option>
            <option value="workshop">Workshop</option>
            <option value="achievement">Achievement</option>
          </select>
          <select className="input-premium" name="templateUsed" value={form.templateUsed} onChange={onChange}>
            <option value="emerald-gold">Emerald Green + Gold</option>
            <option value="royal-blue-silver">Royal Blue + Silver</option>
            <option value="maroon-gold">Maroon + Gold</option>
          </select>
          <input className="input-premium" type="date" name="eventDate" value={form.eventDate} onChange={onChange} />
          <input className="input-premium" type="date" name="expiryDate" value={form.expiryDate} onChange={onChange} />
          <input className="input-premium md:col-span-2" type="file" accept="image/*" onChange={(e) => setSignature(e.target.files?.[0] || null)} />
        </div>
        <div className="grid gap-2 md:grid-cols-3">
          {themeCards.map((theme) => (
            <button
              key={theme.id}
              onClick={() => setForm((prev) => ({ ...prev, templateUsed: theme.id }))}
              className={`rounded-2xl border bg-white p-2 text-left shadow-sm transition dark:bg-slate-900 ${
                form.templateUsed === theme.id ? "border-brand-500 ring-2 ring-brand-500/30" : "border-slate-300"
              }`}
            >
              <div className={`mb-2 h-10 rounded-md bg-gradient-to-r ${theme.swatch}`} />
              <p className="text-sm font-semibold">{theme.label}</p>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={preview} className="btn-secondary">
            Preview Template
          </button>
          <button onClick={generate} className="btn-primary">
            Generate Certificate
          </button>
          {generatedCertificateId && (
            <button onClick={sendGeneratedByEmail} className="btn-secondary">
              Send to Stored Email
            </button>
          )}
          {generatedPdfPath && (
            <a
              className="btn-secondary"
              href={`${backendUrl}${generatedPdfPath}`}
              download
            >
              Download PDF
            </a>
          )}
        </div>
        {message && <p className="text-sm text-emerald-600">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {error && error.includes("SMTP") && (
          <p className="text-xs text-slate-500">
            Set real values in `backend/.env`: SMTP_USER, SMTP_PASS, EMAIL_FROM, then restart backend.
          </p>
        )}
      </div>

      <div className="surface fade-in stagger-1 h-fit p-5">
        <h2 className="mb-3 text-xl font-semibold">Certificate Preview</h2>
        {!previewPath && <p className="text-sm text-slate-500">Generate or preview to render certificate here.</p>}
        {previewPath && (
          <>
            <object data={`${backendUrl}${previewPath}#toolbar=0&navpanes=0&scrollbar=0`} type="application/pdf" className="h-[560px] w-full rounded-lg border bg-white">
              <div className="flex h-[560px] items-center justify-center rounded-lg border bg-slate-50">
                <p className="text-sm text-slate-600">Preview unavailable in embedded mode. Open in new tab.</p>
              </div>
            </object>
            <a
              className="mt-3 inline-block text-sm text-brand-500 underline"
              href={`${backendUrl}${previewPath}`}
              target="_blank"
              rel="noreferrer"
            >
              Open in New Tab
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default GenerateCertificatePage;
