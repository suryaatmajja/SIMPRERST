import { Bell, UserCircle } from "lucide-react";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      {/* Informasi halaman */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">Dashboard</h2>
        <p className="text-sm text-slate-500">Selamat datang di SIMPREST</p>
      </div>

      {/* Informasi pengguna */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          className="text-slate-500 hover:text-blue-700 transition"
          aria-label="Notifikasi"
        >
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-3">
          <UserCircle size={35} className="text-slate-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name || "Pengguna"}
            </p>

            <p className="text-xs text-slate-500">
              {isAdmin ? "Administrator" : "Teknisi"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
