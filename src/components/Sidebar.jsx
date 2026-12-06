import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Layers,
  CalendarDays,
  AlertTriangle,
  ClipboardList,
  History,
  Users,
  ChartColumn,
  LogOut,
  Wrench,
} from "lucide-react";
import { useAuth } from "../context/useAuth";

const mainMenus = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Data Peralatan", path: "/equipment", icon: Package },
  { name: "Kategori Peralatan", path: "/categories", icon: Layers },
  { name: "Jadwal Maintenance", path: "/schedules", icon: CalendarDays },
  { name: "Laporan Kerusakan", path: "/damage-reports", icon: AlertTriangle },
  { name: "Tugas Maintenance", path: "/tasks", icon: ClipboardList },
  { name: "Riwayat Maintenance", path: "/history", icon: History },
];

const adminMenus = [
  { name: "Manajemen Pengguna", path: "/users", icon: Users },
  { name: "Laporan Biaya", path: "/cost-reports", icon: ChartColumn },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    const confirmed = window.confirm("Apakah kamu yakin ingin Logout?");

    if (!confirmed) return;

    logout();
    navigate("/login", { replace: true });
  };

  const renderMenu = (menus) =>
    menus.map((menu) => {
      const Icon = menu.icon;

      return (
        <NavLink
          key={menu.path}
          to={menu.path}
          end={menu.path === "/"}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
              isActive
                ? "bg-blue-600 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <Icon size={19} />
          {menu.name}
        </NavLink>
      );
    });

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Logo */}
      <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-700">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Wrench size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold">SIMPREST</h1>
          <p className="text-xs text-slate-400">Maintenance System</p>
        </div>
      </div>

      {/* Menu */}
      <div className="flex-1 px-4 py-6 overflow-y-auto">
        <p className="text-xs font-semibold text-slate-400 mb-4 px-3">
          MENU UTAMA
        </p>

        <nav className="space-y-1">{renderMenu(mainMenus)}</nav>

        {/* Menu khusus Admin */}
        {isAdmin && (
          <>
            <p className="text-xs font-semibold text-slate-400 mt-8 mb-4 px-3">
              ADMINISTRASI
            </p>

            <nav className="space-y-1">{renderMenu(adminMenus)}</nav>
          </>
        )}
      </div>

      {/* Informasi pengguna dan Logout */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-3 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-semibold">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">
              {user?.name || "Pengguna"}
            </p>

            <p className="text-xs text-slate-400">
              {isAdmin ? "Administrator" : "Teknisi"}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg w-full transition"
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
