import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Wrench, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/useAuth";

function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Proses login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      await login(email, password);

      navigate("/", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "Login gagal. Periksa koneksi server.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Menunggu pemeriksaan sesi
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <LoaderCircle className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Jika sudah login, arahkan ke Dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid md:grid-cols-2">
        {/* Panel Branding */}
        <div className="bg-blue-700 text-white p-10 flex flex-col justify-between min-h-[500px]">
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div className="bg-white/20 p-3 rounded-xl">
                <Wrench size={28} />
              </div>

              <h1 className="text-2xl font-bold tracking-wide">SIMPREST</h1>
            </div>

            <h2 className="text-3xl font-bold leading-tight mb-4">
              Maintenance Management System
            </h2>

            <p className="text-blue-100 leading-relaxed">
              Sistem informasi pengelolaan dan pemeliharaan peralatan restoran
              untuk mendukung operasional yang lebih efektif dan terorganisir.
            </p>
          </div>

          <p className="text-sm text-blue-200">
            © 2026 SIMPREST. All rights reserved.
          </p>
        </div>

        {/* Panel Login */}
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">
              Selamat Datang!
            </h2>

            <p className="text-slate-500">
              Silakan login untuk mengakses sistem SIMPREST.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email"
                autoComplete="username"
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3 pr-12 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={20} className="animate-spin" />
                  Memproses...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
