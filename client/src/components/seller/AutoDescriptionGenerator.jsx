import { useState } from "react";
import { generateDescription } from "../../api/ollamaApi";

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"];
const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Semi-Automatic"];
const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"];

const INITIAL = {
    make: "", model: "", year: String(new Date().getFullYear() - 2),
    kilometersDriven: "", mileage: "", fuelType: "Petrol", transmission: "Manual",
    condition: "Good", features: "",
};

const inputCls = "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white";

function Field({ label, children }) {
    return (
        <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</label>
            {children}
        </div>
    );
}

export default function AutoDescriptionGenerator() {
    const [form, setForm] = useState(INITIAL);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);

    const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

    const handleGenerate = async () => {
        if (!form.make.trim() || !form.model.trim()) { setError("CarMake and Model are required"); return; }
        setLoading(true); setError(null); setResult(null);
        try {
            const res = await generateDescription({
                ...form,
                make: form.make.trim(),
                model: form.model.trim(),
                year: Number(form.year),
                kilometersDriven: Number(form.kilometersDriven),
                mileage: Number(form.mileage),
                features: form.features.split(",").map((f) => f.trim()).filter(Boolean),
            });
            setResult(res.description);
        } catch (err) {
            setError(err.response?.data?.message || err.message || "Generation failed. Is Ollama running?");
        } finally { setLoading(false); }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(result);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-violet-700 to-purple-800 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white text-lg">📝</div>
                    <div>
                        <h2 className="text-white font-bold text-lg">Auto Description Generator</h2>
                        <p className="text-violet-200 text-xs">Powered by Ollama · Generates a compelling listing description</p>
                    </div>
                </div>
            </div>

            <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="CarMake *">
                        <input className={inputCls} placeholder="e.g. Toyota" value={form.make} onChange={(e) => set("make", e.target.value)} required />
                    </Field>
                    <Field label="Model *">
                        <input className={inputCls} placeholder="e.g. Innova Crysta" value={form.model} onChange={(e) => set("model", e.target.value)} required />
                    </Field>
                    <Field label="Year">
                        <input className={inputCls} type="number" value={form.year} onChange={(e) => set("year", e.target.value)} min="1980" max={new Date().getFullYear() + 1} />
                    </Field>
                    <Field label="Kilometers Driven (km)">
                        <input className={inputCls} type="number" placeholder="e.g. 45000" value={form.kilometersDriven} onChange={(e) => set("kilometersDriven", e.target.value)} />
                    </Field>
                    <Field label="Mileage (km/l)">
                        <input className={inputCls} type="number" placeholder="e.g. 18.5" value={form.mileage} onChange={(e) => set("mileage", e.target.value)} />
                    </Field>
                    <Field label="Fuel Type">
                        <select className={inputCls} value={form.fuelType} onChange={(e) => set("fuelType", e.target.value)}>
                            {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
                        </select>
                    </Field>
                    <Field label="Transmission">
                        <select className={inputCls} value={form.transmission} onChange={(e) => set("transmission", e.target.value)}>
                            {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
                        </select>
                    </Field>
                    <Field label="Condition">
                        <select className={inputCls} value={form.condition} onChange={(e) => set("condition", e.target.value)}>
                            {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                        </select>
                    </Field>
                    <Field label="Features (comma-separated)">
                        <input className={inputCls} placeholder="e.g. Sunroof, ABS, Camera" value={form.features} onChange={(e) => set("features", e.target.value)} />
                    </Field>
                </div>

                {error && <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-lg">⚠ {error}</p>}

                <button onClick={handleGenerate} disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 text-white font-semibold py-3 rounded-xl transition-all">
                    {loading
                        ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
                        : <><span>✨</span> Generate Description</>}
                </button>

                {result && (
                    <div className="mt-2 bg-violet-50 border border-violet-200 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-violet-800 text-sm">Generated Description</h3>
                            <button onClick={handleCopy}
                                className="text-xs text-violet-600 border border-violet-200 px-3 py-1 rounded-lg hover:bg-violet-100 transition-all">
                                {copied ? "✓ Copied!" : "Copy"}
                            </button>
                        </div>
                        <p className="text-slate-700 text-sm leading-relaxed">{result}</p>
                        <button onClick={() => { setResult(null); setForm(INITIAL); }}
                            className="mt-4 text-xs text-slate-400 hover:text-slate-600 transition-colors">
                            Generate another →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
