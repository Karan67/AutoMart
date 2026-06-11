import { useState } from "react";
import { submitInquiry } from "../../api/carApi";
import { useAuth } from "../../context/AuthContext";

export default function InquiryForm({ carId }) {
    const { user, isAuthenticated } = useAuth();
    const [form, setForm] = useState({
        message: "", guestName: "", guestEmail: "", guestPhone: "",
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.message.trim()) { setError("Please write a message"); return; }
        setLoading(true); setError(null);
        try {
            await submitInquiry(carId, form);
            setSuccess(true);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send inquiry");
        } finally { setLoading(false); }
    };

    const inputCls = "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    if (success) return (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
            <p className="text-3xl mb-2">✅</p>
            <p className="font-bold text-emerald-800">Inquiry Sent!</p>
            <p className="text-sm text-emerald-700 mt-1">The seller will contact you shortly.</p>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800">Contact Seller</h3>

            {!isAuthenticated && (
                <>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Your Name *</label>
                        <input className={inputCls} placeholder="Full name" required
                            value={form.guestName} onChange={(e) => set("guestName", e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Email *</label>
                        <input className={inputCls} type="email" placeholder="you@example.com" required
                            value={form.guestEmail} onChange={(e) => set("guestEmail", e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Phone</label>
                        <input className={inputCls} placeholder="+91 98765 43210"
                            value={form.guestPhone} onChange={(e) => set("guestPhone", e.target.value)} />
                    </div>
                </>
            )}

            <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Message *</label>
                <textarea
                    className={`${inputCls} resize-none`}
                    rows={4}
                    placeholder="Hi, I'm interested in this car. Is it still available?"
                    required
                    value={form.message}
                    onChange={(e) => set("message", e.target.value)}
                />
            </div>

            {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded-lg">⚠ {error}</p>}

            <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
            >
                {loading ? "Sending..." : "📩 Send Inquiry"}
            </button>
        </form>
    );
}
