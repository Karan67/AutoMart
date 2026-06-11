import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError(null);
        try {
            const user = await login(form.email, form.password);
            if (user.role === "admin") navigate("/admin/dashboard");
            else if (user.role === "seller") navigate("/seller/dashboard");
            else navigate("/browse");
        } catch (err) {
            setError(err.response?.data?.message || "Login failed");
        } finally { setLoading(false); }
    };

    const inputCls = "w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <Link to="/" className="text-3xl">🚗</Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-3">Welcome back</h1>
                    <p className="text-slate-400 text-sm mt-1">Sign in to your AutoMart account</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
                            <input className={inputCls} type="email" required placeholder="you@example.com"
                                value={form.email} onChange={(e) => set("email", e.target.value)} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Password</label>
                            <input className={inputCls} type="password" required placeholder="••••••••"
                                value={form.password} onChange={(e) => set("password", e.target.value)} />
                        </div>

                        {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">⚠ {error}</p>}

                        <button type="submit" disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-xl transition-all text-sm">
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-sm text-slate-400 mt-5">
                    Don't have an account?{" "}
                    <Link to="/register" className="text-blue-600 font-medium hover:underline">Register</Link>
                </p>
            </div>
        </div>
    );
}
