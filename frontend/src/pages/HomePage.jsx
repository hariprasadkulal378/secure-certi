import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const coreItems = [
  { title: "Secure certificate identity", text: "Unique encrypted ID for every issuance." },
  { title: "Instant verification flow", text: "Validate by ID or QR with live lookup." },
  { title: "Official premium PDF", text: "Institutional-ready certificate output." }
];

const HomePage = () => {
  return (
    <div className="relative h-screen overflow-hidden bg-[#EEF2F8] text-slate-900">
      <motion.div
        aria-hidden
        className="absolute -left-40 top-72 h-[360px] w-[360px] rounded-full bg-[#BFD9FF]"
        animate={{ x: [0, 24, 0], y: [0, -16, 0], scale: [1, 1.04, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute right-[26%] top-28 h-[300px] w-[300px] rounded-full bg-[#D7CCFA]"
        animate={{ x: [0, -20, 0], y: [0, 16, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute -right-24 bottom-20 h-[340px] w-[340px] rounded-full bg-[#A6EEE2]"
        animate={{ x: [0, 18, 0], y: [0, -10, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute left-[19%] top-[68%] h-[250px] w-[250px] rounded-full bg-[#F4E09A]"
        animate={{ y: [0, -12, 0], scale: [1, 1.03, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      {[...Array(12)].map((_, idx) => (
        <motion.span
          key={idx}
          className="absolute h-2.5 w-2.5 rounded-full bg-[#D7DDE8]"
          style={{ left: `${8 + idx * 7}%`, top: `${16 + ((idx * 11) % 62)}%` }}
          animate={{ y: [0, -12, 0], opacity: [0.25, 0.8, 0.25] }}
          transition={{ duration: 4.5 + (idx % 4), repeat: Infinity, ease: "easeInOut", delay: idx * 0.25 }}
        />
      ))}

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 pb-6 pt-6 md:px-8">
        <header className="mx-auto mb-8 max-w-[1240px] border-b border-[#D6DDE9] pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-900">
              <span className="h-3 w-3 rounded-full bg-slate-900 shadow-[0_0_0_4px_rgba(15,23,42,0.06)]" />
              <span className="text-3xl font-bold tracking-tight md:text-4xl">SecureCert</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/verify" className="px-3 py-2 text-xl font-medium text-slate-700 transition hover:text-slate-950 md:text-3xl">
                Verify
              </Link>
              <Link
                to="/login"
                className="rounded-2xl border border-[#CDD6E4] bg-white px-6 py-2.5 text-xl font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:px-8 md:py-3 md:text-3xl"
              >
                Admin
              </Link>
            </div>
          </div>
        </header>

        <section className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1fr_0.86fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }} className="max-w-[660px]">
            <p className="mb-5 inline-flex rounded-full border border-[#CCD5E1] bg-[#EEF2F8] px-5 py-2 text-base tracking-[0.08em] text-slate-500 md:text-lg">
              ENTERPRISE CERTIFICATE PLATFORM
            </p>

            <h1 className="text-[clamp(34px,4.7vw,76px)] font-extrabold leading-[0.96] tracking-tight text-[#0E1A38]">
              Premium
              <br />
              Credentials.
              <br />
              Verified Trust.
            </h1>

            <p className="mt-4 text-[clamp(16px,1.35vw,24px)] leading-relaxed text-slate-500">
              Issue, verify, and share official certificates in seconds.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/verify"
                className="rounded-2xl bg-[#0E1A38] px-6 py-3 text-[clamp(14px,0.95vw,18px)] font-semibold text-white shadow-[0_14px_26px_-15px_rgba(14,26,56,0.85)] transition hover:-translate-y-0.5 hover:bg-[#15254A] md:px-8 md:py-3.5"
              >
                Verify Certificate
              </Link>
              <Link
                to="/login"
                className="rounded-2xl border border-[#CED7E3] bg-white px-6 py-3 text-[clamp(14px,0.95vw,18px)] font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md md:px-8 md:py-3.5"
              >
                Admin Login
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.65 }}
            className="rounded-[28px] border border-[#D0D9E6] bg-white/95 p-6 shadow-[0_24px_50px_-38px_rgba(15,23,42,0.48)]"
          >
            <h2 className="mb-4 text-[clamp(30px,2.3vw,44px)] font-bold tracking-tight text-[#0E1A38]">Core</h2>
            <div className="space-y-3">
              {coreItems.map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ x: 5 }}
                  className="flex items-center gap-4 rounded-2xl border border-[#D6DEEA] bg-[#F9FBFF] px-4 py-3"
                >
                  <div className="rounded-xl bg-[#0E1A38] px-3 py-1.5 text-sm font-bold text-white md:text-base">0{index + 1}</div>
                  <div>
                    <h3 className="text-[clamp(16px,1.1vw,22px)] font-semibold text-slate-800">{item.title}</h3>
                    <p className="text-[clamp(12px,0.9vw,15px)] text-slate-500">{item.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
};

export default HomePage;
