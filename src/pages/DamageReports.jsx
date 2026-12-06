import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/useAuth";

const emptyForm = {
  equipment_id: "",
  title: "",
  description: "",
  severity: "Rendah",
  assigned_to: "",
  status: "Menunggu",
};

function DamageReports() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [reports, setReports] = useState([]);
  const [equipmentOptions, setEquipmentOptions] = useState([]);
  const [technicianOptions, setTechnicianOptions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  // Mengambil laporan, peralatan, dan teknisi dari API
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const [reportResponse, optionsResponse] = await Promise.all([
          api.get("/damage-reports"),
          api.get("/damage-reports/options"),
        ]);

        if (!ignore) {
          setReports(reportResponse.data);
          setEquipmentOptions(optionsResponse.data.equipments);
          setTechnicianOptions(optionsResponse.data.technicians);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Gagal mengambil data laporan kerusakan.",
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

  // Mengambil ulang laporan setelah CRUD
  const refreshReports = async () => {
    const response = await api.get("/damage-reports");
    setReports(response.data);
  };

  // Membuka modal tambah
  const openAddModal = () => {
    setFormData(emptyForm);
    setIsEditing(false);
    setSelectedId(null);
    setError("");
    setIsModalOpen(true);
  };

  // Membuka modal edit
  const openEditModal = (item) => {
    setFormData({
      equipment_id: String(item.equipment_id),
      title: item.title,
      description: item.description,
      severity: item.severity,
      assigned_to: item.assigned_to ? String(item.assigned_to) : "",
      status: item.status,
    });

    setSelectedId(item.id);
    setIsEditing(true);
    setError("");
    setIsModalOpen(true);
  };

  // Mengubah nilai form
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menambah dan mengedit laporan
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.equipment_id ||
      !formData.title.trim() ||
      !formData.description.trim()
    ) {
      setError("Peralatan, judul, dan deskripsi wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        equipment_id: Number(formData.equipment_id),
        title: formData.title.trim(),
        description: formData.description.trim(),
        severity: formData.severity,
        assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null,
        status: formData.status,
      };

      if (isEditing) {
        await api.put(`/damage-reports/${selectedId}`, payload);
      } else {
        await api.post("/damage-reports", payload);
      }

      await refreshReports();

      setIsModalOpen(false);
      setFormData(emptyForm);
      setSelectedId(null);
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menyimpan laporan kerusakan.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Menghapus laporan
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus laporan ini?",
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/damage-reports/${id}`);
      await refreshReports();
    } catch (err) {
      setError(
        err.response?.data?.message || "Gagal menghapus laporan kerusakan.",
      );
    }
  };

  // Pencarian laporan
  const filteredReports = reports.filter((item) => {
    const keyword = search.toLowerCase();

    return (
      item.equipment?.toLowerCase().includes(keyword) ||
      item.title?.toLowerCase().includes(keyword) ||
      item.technician?.toLowerCase().includes(keyword)
    );
  });

  // Warna tingkat kerusakan
  const getSeverityStyle = (severity) => {
    if (severity === "Tinggi") {
      return "bg-red-100 text-red-700";
    }

    if (severity === "Sedang") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-green-100 text-green-700";
  };

  // Warna status
  const getStatusStyle = (status) => {
    if (status === "Menunggu") {
      return "bg-yellow-100 text-yellow-700";
    }

    if (status === "Diproses") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-green-100 text-green-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Laporan Kerusakan
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Kelola laporan kerusakan peralatan restoran.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openAddModal}
            disabled={equipmentOptions.length === 0}
            className="flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Plus size={18} />
            Tambah Laporan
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

      {/* Tabel laporan */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Cari peralatan atau kerusakan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">No.</th>
                <th className="px-6 py-4 font-medium">Peralatan</th>
                <th className="px-6 py-4 font-medium">Kerusakan</th>
                <th className="px-6 py-4 font-medium">Tingkat Kerusakan</th>
                <th className="px-6 py-4 font-medium">Teknisi</th>
                <th className="px-6 py-4 font-medium">Status</th>
                {isAdmin && (
                  <th className="px-6 py-4 font-medium text-center">Aksi</th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Memuat data laporan...
                  </td>
                </tr>
              ) : filteredReports.length > 0 ? (
                filteredReports.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-slate-500">{index + 1}</td>

                    <td className="px-6 py-4 font-medium text-slate-800">
                      {item.equipment}
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-700">{item.title}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {item.description}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getSeverityStyle(
                          item.severity,
                        )}`}
                      >
                        {item.severity}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.technician}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => openEditModal(item)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="Edit"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(item.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            title="Hapus"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="px-6 py-10 text-center text-slate-500"
                  >
                    Laporan kerusakan tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 text-sm text-slate-500">
          Menampilkan {filteredReports.length} dari {reports.length} laporan
        </div>
      </div>

      {/* Modal tambah dan edit */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-xl shadow-xl my-8">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {isEditing
                    ? "Edit Laporan Kerusakan"
                    : "Tambah Laporan Kerusakan"}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Lengkapi informasi kerusakan peralatan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Peralatan */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nama Peralatan
                </label>
                <select
                  name="equipment_id"
                  value={formData.equipment_id}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Pilih Peralatan</option>
                  {equipmentOptions.map((equipment) => (
                    <option key={equipment.id} value={equipment.id}>
                      {equipment.name} ({equipment.asset_code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Judul */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Judul Kerusakan
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Contoh: Mesin tidak dapat menyala"
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Deskripsi */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Deskripsi Kerusakan
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Jelaskan kerusakan yang terjadi..."
                  rows="3"
                  required
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Tingkat kerusakan */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tingkat Kerusakan
                </label>
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Rendah">Rendah</option>
                  <option value="Sedang">Sedang</option>
                  <option value="Tinggi">Tinggi</option>
                </select>
              </div>

              {/* Teknisi */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Teknisi yang Ditugaskan
                </label>
                <select
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Belum Ditentukan</option>
                  {technicianOptions.map((technician) => (
                    <option key={technician.id} value={technician.id}>
                      {technician.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Status Laporan
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Diproses">Diproses</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              {/* Tombol */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:bg-blue-300 text-white text-sm font-medium"
                >
                  {saving
                    ? "Menyimpan..."
                    : isEditing
                      ? "Simpan Perubahan"
                      : "Simpan Laporan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DamageReports;
