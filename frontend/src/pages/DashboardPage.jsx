import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../api/client";

const CountUp = ({ value }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const duration = 550;
    const frames = 30;
    const step = Math.max(1, Math.ceil(target / frames));
    let current = 0;
    const tick = setInterval(() => {
      current += step;
      if (current >= target) {
        setDisplay(target);
        clearInterval(tick);
      } else {
        setDisplay(current);
      }
    }, duration / frames);
    return () => clearInterval(tick);
  }, [value]);

  return <>{display.toLocaleString()}</>;
};

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalCertificates: 0,
    certificatesToday: 0,
    verificationAttempts: 0,
    recentActivity: []
  });
  const [recentCertificates, setRecentCertificates] = useState([]);

  useEffect(() => {
    api.get("/dashboard/stats").then((res) => setStats(res.data));
    api
      .get("/certificates", { params: { limit: 1000 } })
      .then((res) => setRecentCertificates(res.data.data || []))
      .catch(() => setRecentCertificates([]));
  }, []);

  const cards = [
    {
      label: "Total Certificates",
      value: stats.totalCertificates,
      color: "from-emerald-500 to-teal-600",
      progress: Math.min(100, Math.max(8, stats.totalCertificates % 100))
    },
    {
      label: "Issued Today",
      value: stats.certificatesToday,
      color: "from-blue-500 to-cyan-600",
      progress: Math.min(100, Math.max(8, stats.certificatesToday * 10))
    },
    {
      label: "Verification Attempts",
      value: stats.verificationAttempts,
      color: "from-violet-500 to-indigo-600",
      progress: Math.min(100, Math.max(8, stats.verificationAttempts % 100))
    }
  ];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-white via-blue-50 to-cyan-50 p-7 text-slate-900 shadow-sm ring-1 ring-slate-200"
      >
        <div className="absolute -top-12 right-10 h-36 w-36 rounded-full bg-blue-200/40 blur-3xl" />
        <div className="absolute -bottom-16 left-1/4 h-36 w-36 rounded-full bg-cyan-200/40 blur-3xl" />
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Analytics</h1>
        <p className="mt-2 text-sm text-slate-600">
          Monitor certificate generation, verification activity, and operational trends.
        </p>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="grid gap-4 md:grid-cols-3">
            {cards.map((card, i) => (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${card.color} p-6 text-white shadow-lg`}
              >
                <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-white/20 blur-2xl" />
                <p className="text-sm/relaxed opacity-90">{card.label}</p>
                <p className="text-4xl font-extrabold tracking-tight">
                  <CountUp value={card.value} />
                </p>
                <div className="mt-3 h-1.5 rounded-full bg-white/30">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${card.progress}%` }}
                    transition={{ duration: 0.7, delay: 0.2 + i * 0.08 }}
                    className="h-1.5 rounded-full bg-white"
                  />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="surface p-6"
          >
            <h2 className="mb-3 text-xl font-semibold">Recent Activity</h2>
            <ul className="space-y-2 text-sm">
              {stats.recentActivity.map((activity) => (
                <li key={`${activity._id}`} className="rounded-xl border border-slate-200 p-3 shadow-sm">
                  <span className="font-semibold">{activity.action}</span>
                  <span className="ml-1 text-slate-500">by {activity.actor?.name || "System"}</span>
                </li>
              ))}
              {!stats.recentActivity.length && <li className="text-slate-500">No activity yet.</li>}
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
          className="surface relative overflow-hidden p-6 lg:col-span-4"
        >
          <div className="absolute -right-8 -top-10 h-28 w-28 rounded-full bg-blue-100 blur-2xl" />
          <h3 className="text-lg font-semibold">Live Summary</h3>
          <p className="mt-1 text-sm text-slate-500">Current operational snapshot.</p>
          <div className="mt-5 space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Certificates Today</p>
              <p className="text-2xl font-bold text-slate-800">
                <CountUp value={stats.certificatesToday} />
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Total Issued</p>
              <p className="text-2xl font-bold text-slate-800">
                <CountUp value={stats.totalCertificates} />
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Verification Attempts</p>
              <p className="text-2xl font-bold text-slate-800">
                <CountUp value={stats.verificationAttempts} />
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="surface p-6"
      >
        <h2 className="mb-4 text-xl font-semibold">All Generated Certificates</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="text-left text-slate-500">
                <th className="px-3 py-2 font-medium">Student Name</th>
                <th className="px-3 py-2 font-medium">Certificate ID</th>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentCertificates.map((cert) => (
                <tr key={cert._id} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-medium text-slate-800">{cert.studentName}</td>
                  <td className="px-3 py-2 text-slate-600">{cert.certificateId}</td>
                  <td className="px-3 py-2 text-slate-600">{new Date(cert.issuedDate).toLocaleDateString()}</td>
                  <td className="px-3 py-2 text-slate-600">{cert.certificateType}</td>
                </tr>
              ))}
              {!recentCertificates.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                    No certificates generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;
