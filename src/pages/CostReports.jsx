import { useEffect, useState } from "react";
import { Search, Banknote, Receipt, Wrench, CalendarDays } from "lucide-react";
import api from "../services/api";

function CostReports() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mengambil data laporan biaya dari database
  useEffect(() => {
    let ignore = false;

    const fetchReports = async () => {
      try {
        const response = await api.get("/cost-reports");

        if (!ignore) {
          setReports(
            response.data.map((item) => ({
              ...item,
              cost: Number(item.cost),
            })),
          );

          setError("");
        }
      } catch (error) {
        if (!ignore) {
          console.error("Gagal mengambil laporan biaya:", error);

          setError(
            error.response?.data?.message ||
              "Gagal mengambil data laporan biaya. Periksa koneksi backend.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => {
      ignore = true;
    };
  }, []);

  // Filter pencarian dan jenis maintenance
  const filteredReports = reports.filter((item) => {
    const matchesSearch =
      (item.equipment || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.technician || "").toLowerCase().includes(search.toLowerCase()) ||
      (item.action || "").toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "Semua" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  // Menghitung total biaya
  const totalCost = reports.reduce((total, item) => total + item.cost, 0);

  // Menghitung biaya preventive
  const preventiveCost = reports
    .filter((item) => item.type === "Preventive")
    .reduce((total, item) => total + item.cost, 0);

  // Menghitung biaya corrective
  const correctiveCost = reports
    .filter((item) => item.type === "Corrective")
    .reduce((total, item) => total + item.cost, 0);

  // Format mata uang Rupiah
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format tanggal
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Laporan Biaya</h1>

        <p className="text-sm text-slate-500 mt-1">
          Rekap pengeluaran untuk seluruh aktivitas maintenance peralatan.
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
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Biaya */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Biaya</p>

              <h2 className="text-xl font-bold text-slate-800 mt-2">
                {loading ? "Memuat..." : formatCurrency(totalCost)}
              </h2>
            </div>

            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <Banknote size={23} />
            </div>
          </div>
        </div>

        {/* Total Transaksi */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Transaksi</p>

              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {loading ? "..." : reports.length}
              </h2>
            </div>

            <div className="p-3 bg-slate-100 rounded-lg text-slate-600">
              <Receipt size={23} />
            </div>
          </div>
        </div>

        {/* Biaya Preventive */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Biaya Preventive</p>

              <h2 className="text-xl font-bold text-slate-800 mt-2">
                {loading ? "Memuat..." : formatCurrency(preventiveCost)}
              </h2>
            </div>

            <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
              <CalendarDays size={23} />
            </div>
          </div>
        </div>

        {/* Biaya Corrective */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Biaya Corrective</p>

              <h2 className="text-xl font-bold text-slate-800 mt-2">
                {loading ? "Memuat..." : formatCurrency(correctiveCost)}
              </h2>
            </div>

            <div className="p-3 bg-orange-100 rounded-lg text-orange-600">
              <Wrench size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Cost Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">
                Rincian Biaya Maintenance
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Daftar biaya berdasarkan aktivitas maintenance yang selesai.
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

                <th className="px-6 py-4 font-semibold">Tindakan</th>

                <th className="px-6 py-4 font-semibold">Biaya</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Memuat data laporan biaya...
                  </td>
                </tr>
              ) : filteredReports.length > 0 ? (
                filteredReports.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {item.equipment}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          item.type === "Preventive"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-orange-100 text-orange-700"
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

                    <td className="px-6 py-4 text-slate-600">{item.action}</td>

                    <td className="px-6 py-4 font-semibold text-slate-800">
                      {formatCurrency(item.cost)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Tidak ada data biaya ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-slate-500">
            Menampilkan {filteredReports.length} dari {reports.length} transaksi
          </p>

          <p className="text-sm font-semibold text-slate-800">
            Total hasil filter:{" "}
            {formatCurrency(
              filteredReports.reduce((total, item) => total + item.cost, 0),
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default CostReports;
