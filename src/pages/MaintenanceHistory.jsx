import { useEffect, useState } from "react";
import {
  Search,
  History,
  CheckCircle,
  CalendarDays,
  Wrench,
} from "lucide-react";
import api from "../services/api";

function MaintenanceHistory() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [selectedHistory, setSelectedHistory] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil riwayat maintenance dari database
  useEffect(() => {
    let ignore = false;

    const fetchHistory = async () => {
      try {
        const response = await api.get("/maintenance-history");

        if (!ignore) {
          setHistory(
            response.data.map((item) => ({
              ...item,
              cost: Number(item.cost),
            })),
          );

          setError("");
        }
      } catch (error) {
        if (!ignore) {
          console.error("Gagal mengambil riwayat maintenance:", error);

          setError(
            error.response?.data?.message ||
              "Gagal mengambil riwayat maintenance. Periksa koneksi backend.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchHistory();

    return () => {
      ignore = true;
    };
  }, []);

  // Filter pencarian dan jenis maintenance
  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      (item.equipment || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.technician || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.action || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "Semua" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  // Menghitung jumlah preventive dan corrective
  const preventiveCount = history.filter(
    (item) => item.type === "Preventive",
  ).length;

  const correctiveCount = history.filter(
    (item) => item.type === "Corrective",
  ).length;

  // Format mata uang Rupiah
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Riwayat Maintenance
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Lihat catatan seluruh aktivitas maintenance peralatan.
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}

          <button
            onClick={() => window.location.reload()}
            className="ml-2 font-semibold underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Maintenance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Maintenance</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {loading ? "..." : history.length}
              </h2>
            </div>

            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <History size={23} />
            </div>
          </div>
        </div>

        {/* Preventive */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Preventive</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {loading ? "..." : preventiveCount}
              </h2>
            </div>

            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
              <CalendarDays size={23} />
            </div>
          </div>
        </div>

        {/* Corrective */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Corrective</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {loading ? "..." : correctiveCount}
              </h2>
            </div>

            <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
              <Wrench size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Catatan Maintenance
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Daftar pekerjaan maintenance yang telah diselesaikan.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Cari peralatan atau teknisi..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Filter */}
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Semua">Semua Jenis</option>
                <option value="Preventive">Preventive</option>
                <option value="Corrective">Corrective</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Peralatan</th>

                <th className="px-6 py-4 font-semibold">Jenis</th>

                <th className="px-6 py-4 font-semibold">Teknisi</th>

                <th className="px-6 py-4 font-semibold">Tanggal</th>

                <th className="px-6 py-4 font-semibold">Biaya</th>

                <th className="px-6 py-4 font-semibold">Detail</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Memuat riwayat maintenance...
                  </td>
                </tr>
              ) : filteredHistory.length > 0 ? (
                filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {item.equipment}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          item.type === "Preventive"
                            ? "bg-purple-100 text-purple-700"
                            : item.type === "Corrective"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.type}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.technician}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(item.date)}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-700">
                      {formatCurrency(item.cost)}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        onClick={() => setSelectedHistory(item)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Lihat Detail
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Tidak ada riwayat maintenance ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
          Menampilkan {filteredHistory.length} dari {history.length} riwayat
        </div>
      </div>

      {/* Detail Modal */}
      {selectedHistory && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-800">
                Detail Maintenance
              </h2>

              <button
                onClick={() => setSelectedHistory(null)}
                className="text-slate-400 hover:text-slate-700 text-xl"
              >
                &times;
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs text-slate-500">Peralatan</p>

                <p className="font-medium text-slate-800 mt-1">
                  {selectedHistory.equipment}
                </p>

                {selectedHistory.asset_code && (
                  <p className="text-xs text-slate-500 mt-1">
                    Kode aset: {selectedHistory.asset_code}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500">Jenis Maintenance</p>

                  <p className="font-medium text-slate-800 mt-1">
                    {selectedHistory.type}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Teknisi</p>

                  <p className="font-medium text-slate-800 mt-1">
                    {selectedHistory.technician}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Tanggal</p>

                  <p className="font-medium text-slate-800 mt-1">
                    {formatDate(selectedHistory.date)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Biaya</p>

                  <p className="font-medium text-slate-800 mt-1">
                    {formatCurrency(selectedHistory.cost)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500">Tindakan Maintenance</p>

                <p className="text-sm text-slate-700 mt-1">
                  {selectedHistory.action || "-"}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Catatan</p>

                <p className="text-sm text-slate-700 mt-1">
                  {selectedHistory.notes || "Tidak ada catatan."}
                </p>
              </div>

              <div className="flex items-center gap-2 bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                <CheckCircle size={18} />
                Maintenance telah diselesaikan.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedHistory(null)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenanceHistory;
