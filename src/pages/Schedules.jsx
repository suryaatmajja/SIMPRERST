import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, CalendarDays } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";

function Schedules() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [schedules, setSchedules] = useState([]);
  const [equipmentOptions, setEquipmentOptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    equipment_id: "",
    title: "",
    scheduled_date: "",
    status: "Terjadwal",
  });

  // Mengambil jadwal dan daftar peralatan dari API
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const [scheduleResponse, equipmentResponse] = await Promise.all([
          api.get("/schedules"),
          api.get("/schedules/equipments"),
        ]);

        if (!ignore) {
          setSchedules(scheduleResponse.data);
          setEquipmentOptions(equipmentResponse.data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Gagal mengambil data jadwal maintenance.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  // Mengambil ulang daftar jadwal setelah CRUD
  const refreshSchedules = async () => {
    const response = await api.get("/schedules");
    setSchedules(response.data);
  };

  // Membuka modal tambah jadwal
  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      equipment_id: "",
      title: "",
      scheduled_date: "",
      status: "Terjadwal",
    });
    setShowModal(true);
  };

  // Membuka modal edit jadwal
  const handleEdit = (schedule) => {
    setEditingId(schedule.id);
    setFormData({
      equipment_id: String(schedule.equipment_id),
      title: schedule.title,
      scheduled_date: String(schedule.scheduled_date).slice(0, 10),
      status: schedule.status,
    });
    setShowModal(true);
  };

  // Mengubah nilai form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menyimpan jadwal baru atau perubahan jadwal
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.equipment_id ||
      !formData.title.trim() ||
      !formData.scheduled_date
    ) {
      setError("Semua data jadwal wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        equipment_id: Number(formData.equipment_id),
        title: formData.title.trim(),
        scheduled_date: formData.scheduled_date,
        status: formData.status,
      };

      if (editingId) {
        await api.put(`/schedules/${editingId}`, payload);
      } else {
        await api.post("/schedules", payload);
      }

      await refreshSchedules();
      setShowModal(false);
      setEditingId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menyimpan jadwal maintenance.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Menghapus jadwal
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus jadwal ini?",
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/schedules/${id}`);
      await refreshSchedules();
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menghapus jadwal maintenance.",
      );
    }
  };

  // Pencarian jadwal
  const filteredSchedules = schedules.filter((schedule) => {
    const keyword = search.toLowerCase();

    return (
      schedule.equipment?.toLowerCase().includes(keyword) ||
      schedule.title?.toLowerCase().includes(keyword) ||
      schedule.status?.toLowerCase().includes(keyword)
    );
  });

  // Format tanggal Indonesia
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
      "id-ID",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
    );
  };

  // Warna status
  const getStatusClass = (status) => {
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
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Jadwal Maintenance
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola jadwal perawatan peralatan restoran.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={handleAdd}
            disabled={equipmentOptions.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition"
          >
            <Plus size={18} />
            Tambah Jadwal
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        {/* Search */}
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Cari peralatan atau kegiatan maintenance..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">No.</th>
                <th className="px-6 py-4 font-semibold">Nama Peralatan</th>
                <th className="px-6 py-4 font-semibold">
                  Kegiatan Maintenance
                </th>
                <th className="px-6 py-4 font-semibold">Tanggal</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                {isAdmin && (
                  <th className="px-6 py-4 font-semibold text-center">Aksi</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Memuat data jadwal...
                  </td>
                </tr>
              ) : filteredSchedules.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Belum ada data jadwal maintenance.
                  </td>
                </tr>
              ) : (
                filteredSchedules.map((schedule, index) => (
                  <tr
                    key={schedule.id}
                    className="hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4 text-slate-600">{index + 1}</td>

                    <td className="px-6 py-4 font-medium text-slate-800">
                      {schedule.equipment}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {schedule.title}
                    </td>

                    <td className="px-6 py-4 text-slate-600 whitespace-nowrap">
                      {formatDate(schedule.scheduled_date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(
                          schedule.status,
                        )}`}
                      >
                        {schedule.status}
                      </span>
                    </td>

                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(schedule)}
                            title="Edit jadwal"
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(schedule.id)}
                            title="Hapus jadwal"
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && (
          <div className="px-6 py-4 border-t border-slate-200 text-sm text-slate-500">
            Menampilkan {filteredSchedules.length} dari {schedules.length}{" "}
            jadwal
          </div>
        )}
      </div>

      {/* Modal */}
      {isAdmin && showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingId ? "Edit Jadwal" : "Tambah Jadwal"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Lengkapi informasi jadwal maintenance.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Nama Peralatan
                </label>
                <select
                  name="equipment_id"
                  value={formData.equipment_id}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih Peralatan</option>
                  {equipmentOptions.map((equipment) => (
                    <option key={equipment.id} value={equipment.id}>
                      {equipment.name} ({equipment.asset_code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Kegiatan Maintenance
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Contoh: Pembersihan mesin espresso"
                  required
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Tanggal Maintenance
                </label>
                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="date"
                    name="scheduled_date"
                    value={formData.scheduled_date}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Terlewat">Terlewat</option>
                </select>
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300 rounded-lg transition"
                >
                  {saving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Schedules;
