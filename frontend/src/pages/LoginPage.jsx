import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/admin");
    } catch (err) {
      const message = err?.response?.data?.message;
      if (message) {
        setError(message);
      } else {
        setError("Backend unreachable. Start backend on http://localhost:5000");
      }
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-white via-slate-50 to-blue-50 p-4">
      <form onSubmit={onSubmit} className="surface fade-in w-full max-w-md space-y-4 p-7">
        <div className="flex items-center gap-2 text-brand-500">
          <ShieldCheck className="h-6 w-6" />
          <h1 className="text-xl font-bold">Admin Login</h1>
        </div>
        <Link to="/" className="block text-xs text-slate-500 underline">Back to homepage</Link>
        <input
          className="input-premium w-full"
          placeholder="Email"
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
        />
        <input
          className="input-premium w-full"
          placeholder="Password"
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button className="btn-primary w-full">Sign In</button>
      </form>
    </div>
  );
};

export default LoginPage;
