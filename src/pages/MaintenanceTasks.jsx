import { useEffect, useState } from "react";
import { Search, ClipboardList, CheckCircle, Clock, X } from "lucide-react";
import api from "../services/api";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const emptyForm = {
  technician_id: "",
  maintenance_date: getTodayDate(),
  action_taken: "",
  cost: "0",
  notes: "",
};

function MaintenanceTasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // State modal pencatatan maintenance
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loadingTechnicians, setLoadingTechnicians] = useState(false);

  // Mengambil data tugas dari API
  useEffect(() => {
    let ignore = false;

    const loadTasks = async () => {
      try {
        const response = await api.get("/maintenance-tasks");

        if (!ignore) {
          setTasks(response.data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Gagal mengambil data tugas maintenance.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadTasks();

    return () => {
      ignore = true;
    };
  }, []);

  // Memperbarui status selain Selesai
  const updateStatus = async (task, newStatus) => {
    const type = task.type === "Preventive" ? "preventive" : "corrective";

    setUpdatingId(task.id);
    setError("");
    setMessage("");

    try {
      await api.patch(`/maintenance-tasks/${type}/${task.source_id}/status`, {
        status: newStatus,
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === task.id ? { ...item, status: newStatus } : item,
        ),
      );

      setMessage("Status tugas berhasil diperbarui.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal memperbarui status tugas.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Membuka modal pencatatan hasil maintenance
  const openCompletionModal = async (task) => {
    setSelectedTask(task);
    setFormData({
      ...emptyForm,
      maintenance_date: getTodayDate(),
    });
    setError("");
    setMessage("");

    // Teknisi hanya perlu dipilih untuk Preventive
    if (task.type === "Preventive") {
      try {
        setLoadingTechnicians(true);

        const response = await api.get("/users");

        const technicianOptions = response.data.filter(
          (user) => user.role === "technician",
        );

        setTechnicians(technicianOptions);
      } catch (err) {
        setError(
          err.response?.data?.message || "Gagal mengambil daftar teknisi.",
        );
        return;
      } finally {
        setLoadingTechnicians(false);
      }
    }

    setIsModalOpen(true);
  };

  // Mengubah input form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menyimpan hasil maintenance dan menyelesaikan tugas
  const handleCompleteTask = async (e) => {
    e.preventDefault();

    if (!selectedTask) return;

    const type =
      selectedTask.type === "Preventive" ? "preventive" : "corrective";

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        status: "Selesai",
        maintenance_date: formData.maintenance_date,
        action_taken: formData.action_taken,
        cost: formData.cost,
        notes: formData.notes,
      };

      if (type === "preventive") {
        payload.technician_id = Number(formData.technician_id);
      }

      const response = await api.patch(
        `/maintenance-tasks/${type}/${selectedTask.source_id}/status`,
        payload,
      );

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === selectedTask.id ? { ...item, status: "Selesai" } : item,
        ),
      );

      setMessage(
        response.data.message ||
          "Tugas berhasil diselesaikan dan riwayat maintenance berhasil disimpan.",
      );

      setIsModalOpen(false);
      setSelectedTask(null);
      setFormData(emptyForm);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menyimpan hasil maintenance.",
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.equipment.toLowerCase().includes(search.toLowerCase()) ||
      task.title.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "Semua" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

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
        return "bg-slate-100 text-slate-600";
    }
  };

  const getTypeStyle = (type) => {
    return type === "Preventive"
      ? "bg-purple-100 text-purple-700"
      : "bg-orange-100 text-orange-700";
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const handleStatusChange = (task, newStatus) => {
    if (newStatus === "Selesai") {
      openCompletionModal(task);
    } else {
      updateStatus(task, newStatus);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tugas Maintenance</h1>
        <p className="text-sm text-slate-500 mt-1">
          Daftar pekerjaan maintenance yang ditugaskan kepada Anda.
        </p>
      </div>

      {/* Notification */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Tugas</p>
              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {tasks.length}
              </h2>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
              <ClipboardList size={23} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Sedang Dikerjakan</p>
              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {
                  tasks.filter((task) => task.status === "Sedang Dikerjakan")
                    .length
                }
              </h2>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg text-yellow-600">
              <Clock size={23} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Tugas Selesai</p>
              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                {tasks.filter((task) => task.status === "Selesai").length}
              </h2>
            </div>
            <div className="p-3 bg-green-100 rounded-lg text-green-600">
              <CheckCircle size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Task Table */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-5 border-b border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-800">Daftar Tugas</h2>
              <p className="text-sm text-slate-500 mt-1">
                Tugas maintenance yang perlu ditangani.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  placeholder="Cari tugas..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full sm:w-56 pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Semua">Semua Status</option>
                <option value="Terjadwal">Terjadwal</option>
                <option value="Sedang Dikerjakan">Sedang Dikerjakan</option>
                <option value="Selesai">Selesai</option>
                <option value="Terlewat">Terlewat</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-6 py-4 font-semibold">Peralatan</th>
                <th className="px-6 py-4 font-semibold">Nama Tugas</th>
                <th className="px-6 py-4 font-semibold">Jenis</th>
                <th className="px-6 py-4 font-semibold">Tanggal</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Memuat data tugas...
                  </td>
                </tr>
              ) : filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {task.equipment}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      <p>{task.title}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {task.source}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeStyle(task.type)}`}
                      >
                        {task.type}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(task.date)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      {task.status !== "Selesai" &&
                      task.status !== "Terlewat" ? (
                        <select
                          value={task.status}
                          disabled={updatingId === task.id}
                          onChange={(e) =>
                            handleStatusChange(task, e.target.value)
                          }
                          className="border border-slate-300 rounded-lg px-2 py-2 text-xs outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100 disabled:cursor-wait"
                        >
                          <option value="Terjadwal">Terjadwal</option>
                          <option value="Sedang Dikerjakan">
                            Mulai Dikerjakan
                          </option>
                          <option value="Selesai">Selesaikan</option>
                        </select>
                      ) : (
                        <span
                          className={`text-xs font-medium ${
                            task.status === "Selesai"
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {task.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-slate-400">
                    Tidak ada tugas ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500">
          Menampilkan {filteredTasks.length} dari {tasks.length} tugas
        </div>
      </div>

      {/* Modal Pencatatan Hasil Maintenance */}
      {isModalOpen && selectedTask && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Selesaikan Maintenance
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Lengkapi hasil pengerjaan maintenance.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={saving}
                className="text-slate-400 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleCompleteTask} className="p-5 space-y-4">
              {/* Informasi tugas */}
              <div className="bg-slate-50 rounded-lg p-4 space-y-1">
                <p className="text-xs text-slate-500">Peralatan</p>
                <p className="font-semibold text-slate-800">
                  {selectedTask.equipment}
                </p>
                <p className="text-sm text-slate-600">{selectedTask.title}</p>
                <span
                  className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${getTypeStyle(selectedTask.type)}`}
                >
                  {selectedTask.type}
                </span>
              </div>

              {/* Teknisi Preventive */}
              {selectedTask.type === "Preventive" && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Teknisi Pelaksana
                  </label>

                  <select
                    name="technician_id"
                    value={formData.technician_id}
                    onChange={handleChange}
                    required
                    disabled={loadingTechnicians || saving}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">
                      {loadingTechnicians
                        ? "Memuat teknisi..."
                        : "Pilih teknisi"}
                    </option>

                    {technicians.map((technician) => (
                      <option key={technician.id} value={technician.id}>
                        {technician.name}
                      </option>
                    ))}
                  </select>

                  {!loadingTechnicians && technicians.length === 0 && (
                    <p className="text-xs text-red-500 mt-1">
                      Belum ada pengguna dengan role Teknisi.
                    </p>
                  )}
                </div>
              )}

              {/* Tanggal */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tanggal Maintenance
                </label>
                <input
                  type="date"
                  name="maintenance_date"
                  value={formData.maintenance_date}
                  onChange={handleChange}
                  required
                  disabled={saving}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Tindakan */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tindakan Maintenance
                </label>
                <textarea
                  name="action_taken"
                  value={formData.action_taken}
                  onChange={handleChange}
                  placeholder="Jelaskan tindakan yang dilakukan..."
                  rows="3"
                  required
                  disabled={saving}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Biaya */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Biaya Maintenance (Rp)
                </label>
                <input
                  type="number"
                  name="cost"
                  value={formData.cost}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                  disabled={saving}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Catatan tambahan (opsional)"
                  rows="3"
                  disabled={saving}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    loadingTechnicians ||
                    (selectedTask.type === "Preventive" &&
                      technicians.length === 0)
                  }
                  className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan dan Selesaikan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaintenanceTasks;
