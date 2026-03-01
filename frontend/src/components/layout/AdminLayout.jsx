import { NavLink, Outlet } from "react-router-dom";
import { BarChart3, FilePlus2, Files, LogOut, Moon, ShieldCheck, Sun, ScanLine } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: BarChart3 },
  { to: "/admin/generate", label: "Generate", icon: FilePlus2 },
  { to: "/admin/certificates", label: "Certificates", icon: Files },
  { to: "/admin/verify", label: "Verify", icon: ScanLine }
];

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen md:grid md:grid-cols-[300px_1fr]">
      <aside className="relative border-r border-slate-200 bg-white p-5 text-slate-700">
        <div className="relative mb-8 flex items-center gap-2 font-bold text-blue-700">
          <ShieldCheck className="h-6 w-6" />
          <span>SecureCert</span>
        </div>
        <nav className="relative space-y-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2.5 text-base transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-md"
                    : "text-slate-600 hover:bg-slate-100 hover:shadow-sm"
                }`
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="relative mt-8 space-y-2 text-sm">
          <p className="font-semibold text-slate-800">{user?.name}</p>
          <p className="text-slate-500">{user?.role}</p>
          <button onClick={toggleTheme} className="btn-secondary flex items-center gap-2">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Toggle Theme
          </button>
          <button onClick={logout} className="flex items-center gap-2 rounded-xl border border-red-300 px-3 py-2 text-red-600 transition hover:bg-red-50">
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
      <main className="bg-gradient-to-br from-slate-50 via-white to-blue-50 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
