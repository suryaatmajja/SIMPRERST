import { useEffect, useState } from "react";
import {
  Package,
  CalendarDays,
  AlertTriangle,
  CheckCircle,
  Clock,
  Wrench,
} from "lucide-react";
import api from "../services/api";

const summaryConfig = [
  {
    title: "Total Peralatan",
    key: "totalEquipment",
    description: "Peralatan terdaftar",
    icon: Package,
    color: "blue",
  },
  {
    title: "Jadwal Maintenance",
    key: "activeSchedules",
    description: "Jadwal aktif",
    icon: CalendarDays,
    color: "purple",
  },
  {
    title: "Laporan Kerusakan",
    key: "pendingReports",
    description: "Menunggu penanganan",
    icon: AlertTriangle,
    color: "orange",
  },
  {
    title: "Maintenance Selesai",
    key: "completedMaintenance",
    description: "Total pekerjaan selesai",
    icon: CheckCircle,
    color: "green",
  },
];

const colorStyles = {
  blue: "bg-blue-100 text-blue-600",
  purple: "bg-purple-100 text-purple-600",
  orange: "bg-orange-100 text-orange-600",
  green: "bg-green-100 text-green-600",
};

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Terjadwal":
      return "bg-blue-100 text-blue-700";
    case "Sedang Dikerjakan":
      return "bg-yellow-100 text-yellow-700";
    case "Selesai":
      return "bg-green-100 text-green-700";
    case "Terlewat":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalEquipment: 0,
      activeSchedules: 0,
      pendingReports: 0,
      completedMaintenance: 0,
    },
    recentSchedules: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadDashboard = async () => {
      try {
        const response = await api.get("/dashboard");

        if (!ignore) {
          setDashboardData(response.data);
          setError("");
        }
      } catch (error) {
        if (!ignore) {
          setError(
            error.response?.data?.message || "Gagal mengambil data dashboard.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Header halaman */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Ringkasan aktivitas maintenance peralatan restoran.
        </p>
      </div>

      {/* Pesan error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-700">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-sm font-medium text-red-700 underline mt-2"
          >
            Muat ulang halaman
          </button>
        </div>
      )}

      {/* Kartu ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {summaryConfig.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white p-5 rounded-xl border border-slate-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{item.title}</p>
                  <h2 className="text-3xl font-bold text-slate-800 mt-2">
                    {loading ? "..." : dashboardData.stats[item.key]}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${colorStyles[item.color]}`}>
                  <Icon size={24} />
                </div>
              </div>

              <p className="text-xs text-slate-400 mt-4">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* Jadwal maintenance terbaru */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Clock size={20} className="text-blue-600" />
            <h2 className="font-semibold text-slate-800">
              Jadwal Maintenance Terbaru
            </h2>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Daftar jadwal maintenance peralatan restoran.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Nama Peralatan</th>
                <th className="px-6 py-4 font-medium">Jenis</th>
                <th className="px-6 py-4 font-medium">Tanggal</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : dashboardData.recentSchedules.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-8 text-center text-slate-400"
                  >
                    Belum ada jadwal maintenance.
                  </td>
                </tr>
              ) : (
                dashboardData.recentSchedules.map((schedule) => (
                  <tr key={schedule.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-700">
                      {schedule.equipment}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {schedule.type}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(schedule.date)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                          schedule.status,
                        )}`}
                      >
                        {schedule.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Informasi tambahan */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex items-start gap-3">
        <Wrench className="text-blue-600 mt-1" size={21} />
        <div>
          <h3 className="font-semibold text-blue-900">Informasi Maintenance</h3>
          <p className="text-sm text-blue-800 mt-1">
            Pastikan setiap kegiatan perawatan dan perbaikan peralatan dicatat
            agar riwayat maintenance dapat dipantau dengan baik.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
