import { useCallback, useEffect, useRef, useState } from "react";
import api from "../api/client";

const CertificatesPage = () => {
  const [certs, setCerts] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [issuedDate, setIssuedDate] = useState("");
  const [selected, setSelected] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [templateByCert, setTemplateByCert] = useState({});
  const isInitialLoadComplete = useRef(false);
  const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const templateOptions = [
    { value: "emerald-gold", label: "Emerald + Gold" },
    { value: "royal-blue-silver", label: "Royal Blue + Silver" },
    { value: "maroon-gold", label: "Maroon + Gold" }
  ];

  const fetchCertificates = useCallback(
    async (filters = {}) => {
      setError("");
      setLoading(true);
      try {
        const params = {
          search: String(filters.search ?? "").trim(),
          type: filters.type ?? "",
          date: filters.issuedDate ?? "",
          limit: 1000
        };
        const { data } = await api.get("/certificates", { params });
        const list = data.data || [];
        setCerts(list);
        setSelected([]);
        setTemplateByCert((prev) => {
          const next = {};
          list.forEach((cert) => {
            next[cert.certificateId] = prev[cert.certificateId] || cert.templateUsed || "emerald-gold";
          });
          return next;
        });
      } catch (err) {
        setError(err?.response?.data?.message || "Could not load certificates");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchCertificates({ search: "", type: "", issuedDate: "" });
    isInitialLoadComplete.current = true;
  }, [fetchCertificates]);

  useEffect(() => {
    if (!isInitialLoadComplete.current) return;
    const timer = setTimeout(() => {
      fetchCertificates({ search, type, issuedDate });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, type, issuedDate, fetchCertificates]);

  const exportCSV = async (route, filename) => {
    const res = await api.get(route, { responseType: "blob" });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareEmail = async (certificateId) => {
    setMessage("");
    setError("");
    try {
      const template = templateByCert[certificateId] || "emerald-gold";
      const { data } = await api.post(`/certificates/${certificateId}/share?template=${template}`);
      setMessage(data.message || `Certificate ${certificateId} emailed successfully`);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to send email for this certificate");
    }
  };

  const downloadWithTemplate = async (certificateId) => {
    setError("");
    try {
      const template = templateByCert[certificateId] || "emerald-gold";
      const { data } = await api.get(`/certificates/${certificateId}/pdf`, { params: { template } });
      window.open(`${backendUrl}${data.pdfPath}`, "_blank");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to generate PDF for selected template");
    }
  };

  const toggleSelected = (certificateId) => {
    setSelected((prev) =>
      prev.includes(certificateId) ? prev.filter((id) => id !== certificateId) : [...prev, certificateId]
    );
  };

  const sendBulkEmail = async () => {
    if (!selected.length) return;
    setError("");
    setMessage("");
    try {
      const { data } = await api.post("/certificates/bulk-email", { certificateIds: selected });
      const sent = data.report.filter((item) => item.status === "sent").length;
      const failed = data.report.filter((item) => item.status !== "sent").length;
      setMessage(`Bulk email complete. Sent: ${sent}, Failed/Skipped: ${failed}`);
    } catch (err) {
      setError(err?.response?.data?.message || "Bulk email failed");
    }
  };

  const deleteCertificate = async (certificateId) => {
    const ok = window.confirm(`Delete certificate ${certificateId}? This action cannot be undone.`);
    if (!ok) return;

    setMessage("");
    setError("");
    try {
      const { data } = await api.delete(`/certificates/${certificateId}`);
      setCerts((prev) => prev.filter((cert) => cert.certificateId !== certificateId));
      setSelected((prev) => prev.filter((id) => id !== certificateId));
      setTemplateByCert((prev) => {
        const next = { ...prev };
        delete next[certificateId];
        return next;
      });
      setMessage(data.message || "Certificate deleted successfully");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to delete certificate");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setType("");
    setIssuedDate("");
    fetchCertificates({ search: "", type: "", issuedDate: "" });
  };

  return (
    <div className="space-y-4">
      <div className="fade-in rounded-3xl bg-gradient-to-r from-white to-blue-50 p-7 text-slate-900 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-3xl font-bold">Certificates</h1>
        <p className="mt-1 text-sm text-slate-600">Manage downloads, filtering, and email delivery for issued certificates.</p>
      </div>

      <div className="surface fade-in stagger-1 grid gap-3 p-4 md:grid-cols-[2fr_1fr_1fr_auto_auto_auto] md:items-center">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ID / student / USN / course"
          className="input-premium min-w-[240px]"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="input-premium">
          <option value="">All Types</option>
          <option value="event-participation">Event Participation</option>
          <option value="internship">Internship</option>
          <option value="workshop">Workshop</option>
          <option value="achievement">Achievement</option>
        </select>
        <input type="date" value={issuedDate} onChange={(e) => setIssuedDate(e.target.value)} className="input-premium" />
        <button onClick={() => fetchCertificates({ search, type, issuedDate })} className="btn-primary">
          Filter
        </button>
        <button onClick={clearFilters} className="btn-secondary">
          Clear
        </button>
        <button onClick={sendBulkEmail} className="btn-secondary">
          Send Selected
        </button>
      </div>

      <div className="surface fade-in flex flex-wrap items-center gap-2 p-4">
        <button onClick={() => exportCSV("/exports/certificates", "certificates.csv")} className="btn-secondary">
          Export Certificates CSV
        </button>
        <button onClick={() => exportCSV("/exports/verification-logs", "verification-logs.csv")} className="btn-secondary">
          Download Verification History
        </button>
      </div>

      {message && <p className="text-sm text-emerald-600">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {error && error.includes("SMTP") && (
        <p className="text-xs text-slate-500">
          Set real values in `backend/.env`: SMTP_USER, SMTP_PASS, EMAIL_FROM, then restart backend.
        </p>
      )}
      {loading && <p className="text-sm text-slate-500">Loading certificates...</p>}
      {!loading && <p className="text-sm text-slate-500">Showing {certs.length} certificates</p>}
      {!loading && certs.length === 0 && (
        <div className="surface rounded-2xl p-8 text-center text-slate-500">No certificates found for current filters.</div>
      )}

      <div className="space-y-2">
        {certs.map((cert) => (
          <div key={cert._id} className="surface fade-in flex flex-col justify-between gap-3 p-4 transition hover:shadow-md xl:flex-row xl:items-center">
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={selected.includes(cert.certificateId)} onChange={() => toggleSelected(cert.certificateId)} />
              <div>
                <p className="font-semibold">{cert.studentName}</p>
                <p className="text-sm text-slate-500">{cert.certificateId} - {cert.studentEmail || "No email stored"}</p>
                <p className="text-xs text-slate-500">
                  {new Date(cert.issuedDate).toLocaleDateString()} - {cert.certificateType}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={templateByCert[cert.certificateId] || "emerald-gold"}
                onChange={(e) => setTemplateByCert((prev) => ({ ...prev, [cert.certificateId]: e.target.value }))}
                className="input-premium py-2 text-sm"
              >
                {templateOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {cert.pdfPath && (
                <a href={`${backendUrl}${cert.pdfPath}`} target="_blank" rel="noreferrer" className="btn-secondary text-sm">
                  View PDF
                </a>
              )}
              {cert.pdfPath && (
                <button onClick={() => downloadWithTemplate(cert.certificateId)} className="btn-secondary text-sm">
                  Download PDF
                </button>
              )}
              <button onClick={() => shareEmail(cert.certificateId)} className="btn-secondary text-sm">
                Share by Email
              </button>
              <button onClick={() => deleteCertificate(cert.certificateId)} className="rounded-xl border border-red-300 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CertificatesPage;
