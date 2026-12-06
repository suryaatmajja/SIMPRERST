import { Bell } from "lucide-react";

function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between">
      {/* Informasi halaman */}
      <div>
        <h2 className="text-lg font-semibold text-slate-800">Dashboard</h2>
        <p className="text-sm text-slate-500">Selamat datang di SIMPREST</p>
      </div>

      {/* Notifikasi */}
      <div>
        <button
          type="button"
          className="text-slate-500 hover:text-blue-700 transition"
          aria-label="Notifikasi"
        >
          <Bell size={21} />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
