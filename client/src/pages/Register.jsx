import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "", email: "", password: "", phone: "",
        role: "buyer", businessName: "", city: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError(null);
        try {
            const user = await register(form);
            navigate(user.role === "seller" ? "/seller/dashboard" : "/browse");
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Registration failed. Is the server running?");
        } finally { setLoading(false); }
    };

    const inputCls = "w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="text-center mb-8">
                    <Link to="/" className="text-3xl">🚗</Link>
                    <h1 className="text-2xl font-bold text-slate-900 mt-3">Create an account</h1>
                    <p className="text-slate-400 text-sm mt-1">Join AutoMart today</p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">I am a</label>
                            <div className="flex gap-2">
                                {["buyer", "seller"].map((r) => (
                                    <button key={r} type="button" onClick={() => set("role", r)}
                                        className={`flex-1 py-2.5 text-sm font-semibold rounded-xl border transition-all capitalize
                                            ${form.role === r ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 text-slate-600 hover:border-blue-300"}`}>
                                        {r === "buyer" ? "🛒 Buyer" : "🏷️ Seller"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {[["Full Name", "name", "text", "Your full name"], ["Email", "email", "email", "you@example.com"], ["Password", "password", "password", "Min 8 characters"], ["Phone", "phone", "tel", "+91 98765 43210"], ["City", "city", "text", "e.g. Mumbai"]].map(([label, key, type, placeholder]) => (
                            <div key={key}>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                                <input className={inputCls} type={type} placeholder={placeholder}
                                    required={["name", "email", "password"].includes(key)}
                                    value={form[key]} onChange={(e) => set(key, e.target.value)} />
                            </div>
                        ))}

                        {form.role === "seller" && (
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Business Name</label>
                                <input className={inputCls} placeholder="Your dealership / business name"
                                    value={form.businessName} onChange={(e) => set("businessName", e.target.value)} />
                            </div>
                        )}

                        {error && <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">⚠ {error}</p>}

                        <button type="submit" disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-xl transition-all text-sm">
                            {loading ? "Creating account..." : "Create Account"}
                        </button>
                    </form>
                </div>

                <p className="text-center text-sm text-slate-400 mt-5">
                    Already have an account?{" "}
                    <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
                </p>
            </div>
        </div>
    );
}
