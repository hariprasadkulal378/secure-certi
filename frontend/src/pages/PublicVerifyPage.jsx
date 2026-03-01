import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import jsQR from "jsqr";
import api from "../api/client";

const badge = {
  valid: "bg-emerald-100 text-emerald-700",
  expired: "bg-amber-100 text-amber-700",
  invalid: "bg-red-100 text-red-700"
};

const PublicVerifyPage = () => {
  const location = useLocation();
  const isAdminView = location.pathname.startsWith("/admin/");
  const [searchParams, setSearchParams] = useSearchParams();
  const [certificateId, setCertificateId] = useState(searchParams.get("certificateId") || "");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanHint, setScanHint] = useState("");
  const [uploading, setUploading] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const canvasRef = useRef(null);

  const verify = async (id = certificateId) => {
    const normalizedId = String(id || "").trim().toUpperCase();
    if (!normalizedId) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await api.get(`/verify/${normalizedId}`);
      setResult(data);
      setCertificateId(normalizedId);
      setSearchParams({ certificateId: normalizedId });
    } catch (err) {
      if (err?.response?.status === 404) {
        setResult({ status: "invalid" });
        setError("Invalid Certificate");
      } else {
        setError(err?.response?.data?.message || "Verification service unavailable. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateId) verify(certificateId);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const stopScanner = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const startScanner = async () => {
    setError("");
    setScanHint("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not available in this browser.");
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    streamRef.current = stream;
    videoRef.current.srcObject = stream;
    setScanning(true);

    const hasBarcodeDetector = "BarcodeDetector" in window;
    const detector = hasBarcodeDetector ? new window.BarcodeDetector({ formats: ["qr_code"] }) : null;
    if (!hasBarcodeDetector) {
      setScanHint("Using compatibility mode scanner for this browser.");
    }

    const poll = async () => {
      if (!videoRef.current || !streamRef.current) return;
      try {
        let raw = "";

        if (detector) {
          const codes = await detector.detect(videoRef.current);
          raw = codes.length && codes[0].rawValue ? codes[0].rawValue : "";
        } else {
          const video = videoRef.current;
          const canvas = canvasRef.current || document.createElement("canvas");
          canvasRef.current = canvas;
          const width = video.videoWidth || 1280;
          const height = video.videoHeight || 720;
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, width, height);
            const imageData = ctx.getImageData(0, 0, width, height);
            const code = jsQR(imageData.data, width, height, { inversionAttempts: "dontInvert" });
            raw = code?.data || "";
          }
        }

        if (raw) {
          let parsed = raw;
          if (raw.includes("certificateId=")) {
            try {
              parsed = new URL(raw).searchParams.get("certificateId");
            } catch {
              parsed = raw.split("certificateId=")[1] || raw;
            }
          }
          if (parsed) {
            setCertificateId(parsed);
            verify(parsed);
            stopScanner();
            return;
          }
        }
      } catch {
        // Ignore detection errors between frames.
      }
      requestAnimationFrame(poll);
    };

    requestAnimationFrame(poll);
  };

  const decodeQrTextToCertificateId = (raw) => {
    if (!raw) return "";
    if (raw.includes("certificateId=")) {
      try {
        return new URL(raw).searchParams.get("certificateId") || "";
      } catch {
        return raw.split("certificateId=")[1] || "";
      }
    }
    return raw;
  };

  const handleQrUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const image = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = dataUrl;
      });

      const canvas = canvasRef.current || document.createElement("canvas");
      canvasRef.current = canvas;
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("Could not initialize QR decoder context");
      ctx.drawImage(image, 0, 0, image.width, image.height);
      const imageData = ctx.getImageData(0, 0, image.width, image.height);
      const qr = jsQR(imageData.data, image.width, image.height, { inversionAttempts: "attemptBoth" });

      if (!qr?.data) {
        setError("Could not decode QR from uploaded image.");
        return;
      }

      const parsed = decodeQrTextToCertificateId(qr.data);
      if (!parsed) {
        setError("QR does not contain a valid certificate reference.");
        return;
      }
      setCertificateId(parsed.toUpperCase());
      await verify(parsed);
    } catch {
      setError("Unable to process uploaded QR image.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-slate-50 to-blue-50">
      <div className={`mx-auto fade-in ${isAdminView ? "max-w-4xl" : "max-w-2xl"} px-4 pb-8 pt-8`}>
      <div className="mb-5 flex items-center justify-between">
        <h1 className="title-premium">Certificate Verification Portal</h1>
        {!isAdminView && (
          <Link to="/" className="btn-secondary text-sm">
            Back to Homepage
          </Link>
        )}
      </div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="surface mb-5 flex flex-wrap gap-2 p-3"
      >
        <input
          value={certificateId}
          onChange={(e) => setCertificateId(e.target.value.toUpperCase())}
          placeholder="Enter Certificate ID"
          className="input-premium w-full md:flex-1"
        />
        <button onClick={() => verify()} className="btn-primary">Verify by ID</button>
        {!scanning ? (
          <button onClick={startScanner} className="btn-secondary">Verify by QR</button>
        ) : (
          <button onClick={stopScanner} className="btn-secondary">Stop</button>
        )}
        <label className="btn-secondary cursor-pointer">
          Upload QR Image
          <input type="file" accept="image/png,image/jpeg,image/jpg" className="hidden" onChange={handleQrUpload} />
        </label>
      </motion.div>
      {scanning && <video ref={videoRef} autoPlay playsInline muted className="mb-4 w-full rounded-xl border" />}
      {scanning && scanHint && <div className="mb-4 text-xs text-slate-500">{scanHint}</div>}

      {loading && <div className="surface mb-4 p-4 text-sm text-slate-500">Verifying certificate...</div>}
      {uploading && <div className="surface mb-4 p-4 text-sm text-slate-500">Processing uploaded QR image...</div>}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="surface space-y-2 rounded-2xl p-5 shadow-sm"
        >
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${badge[result.status]}`}>{result.status?.toUpperCase()}</span>
          {result.certificate && (
            <>
              <p><b>Student:</b> {result.certificate.studentName}</p>
              <p><b>Certificate ID:</b> {result.certificate.certificateId}</p>
              <p><b>Course:</b> {result.certificate.course}</p>
              <p><b>Event:</b> {result.certificate.eventName}</p>
              <p><b>Issued Date:</b> {new Date(result.certificate.issuedDate).toLocaleDateString()}</p>
              <a
                className="text-brand-500 underline"
                href={`${(import.meta.env.VITE_BACKEND_URL || "http://localhost:5000")}${result.certificate.pdfPath}`}
                target="_blank"
                rel="noreferrer"
              >
                View Certificate PDF
              </a>
            </>
          )}
          {result.status === "valid" && <p className="text-emerald-700 font-medium">Valid Certificate. This credential is authentic.</p>}
          {result.message && result.status === "expired" && <p className="text-amber-700">{result.message}</p>}
          {error && <p className="text-red-500">{error}</p>}
        </motion.div>
      )}
      {!result && error && <div className="surface p-4 text-red-600">{error}</div>}
    </div>
    </div>
  );
};

export default PublicVerifyPage;
