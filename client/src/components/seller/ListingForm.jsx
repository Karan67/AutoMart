import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCars } from "../../hooks/useCars";
import { useOllama } from "../../hooks/useOllama";
import PricePredictor from "./PricePredictor";

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"];
const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Semi-Automatic"];
const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"];
const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Coupe", "Convertible", "Truck", "Van", "Wagon"];

const INITIAL = {
    make: "", model: "", year: String(new Date().getFullYear() - 2), variant: "",
    price: "", currency: "INR", priceNegotiable: false,
    kilometersDriven: "", mileage: "", fuelType: "Petrol", transmission: "Manual", condition: "Good",
    bodyType: "Sedan", color: "", numberOfOwners: "1", engineCC: "",
    description: "", features: "",
    "location.city": "", "location.state": "", "location.country": "India",
};

const REQUIRED_TEXT_FIELDS = [
    ["make", "Make is required"],
    ["model", "Model is required"],
    ["variant", "Variant is required"],
    ["color", "Color is required"],
    ["description", "Description is required"],
    ["location.city", "City is required"],
    ["location.state", "State is required"],
];

export default function ListingForm() {
    const [form, setForm] = useState(INITIAL);
    const [errors, setErrors] = useState({});
    const [showPredictor, setShowPredictor] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);
    const { addCar } = useCars();
    const { generateDesc, loading: genLoading } = useOllama();
    const navigate = useNavigate();

    const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

    const validate = () => {
        const e = {};
        REQUIRED_TEXT_FIELDS.forEach(([field, message]) => {
            if (!String(form[field] || "").trim()) e[field] = message;
        });
        if (!form.year || Number(form.year) < 1980) e.year = "Valid year required";
        if (!form.price || Number(form.price) <= 0) e.price = "Valid price required";
        if (!form.kilometersDriven || Number(form.kilometersDriven) < 0) e.kilometersDriven = "Valid kilometers driven required";
        if (!form.mileage || Number(form.mileage) <= 0) e.mileage = "Valid mileage (km/l) required";
        if (!form.numberOfOwners || Number(form.numberOfOwners) < 1) e.numberOfOwners = "Valid owner count required";
        if (!form.engineCC || Number(form.engineCC) <= 0) e.engineCC = "Valid engine CC required";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true); setSubmitError(null);
        try {
            const payload = {
                ...form,
                year: Number(form.year), price: Number(form.price),
                kilometersDriven: Number(form.kilometersDriven),
                mileage: Number(form.mileage),
                numberOfOwners: form.numberOfOwners ? Number(form.numberOfOwners) : 1,
                engineCC: form.engineCC ? Number(form.engineCC) : undefined,
                features: form.features ? form.features.split(",").map((f) => f.trim()).filter(Boolean) : [],
                location: {
                    city: form["location.city"],
                    state: form["location.state"],
                    country: form["location.country"],
                },
            };
            delete payload["location.city"]; delete payload["location.state"]; delete payload["location.country"];
            await addCar(payload);
            navigate("/seller/dashboard");
        } catch (err) {
            setSubmitError(err.response?.data?.message || "Failed to create listing");
        } finally { setSubmitting(false); }
    };

    const handleGenerateDesc = async () => {
        try {
            const desc = await generateDesc({
                make: form.make, model: form.model, year: Number(form.year),
                kilometersDriven: Number(form.kilometersDriven),
                mileage: Number(form.mileage), fuelType: form.fuelType,
                transmission: form.transmission, condition: form.condition,
                features: form.features.split(",").map((f) => f.trim()),
            });
            set("description", desc);
        } catch { }
    };

    const inputCls = "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";
    const Label = ({ text, error, required = false }) => (
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
            {text} {required && <span className="text-red-500">*</span>} {error && <span className="text-red-500 normal-case">— {error}</span>}
        </label>
    );

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">Create New Listing</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Info */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <h2 className="font-bold text-slate-700 mb-4">Car Details</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[["Make", "make"], ["Model", "model"], ["Variant", "variant"]].map(([label, key]) => (
                            <div key={key}>
                                <Label text={label} error={errors[key]} required />
                                <input className={inputCls} value={form[key]} onChange={(e) => set(key, e.target.value)} placeholder={label} required />
                            </div>
                        ))}
                        <div>
                            <Label text="Year" error={errors.year} required />
                            <input className={inputCls} type="number" value={form.year} onChange={(e) => set("year", e.target.value)} min="1980" max={new Date().getFullYear() + 1} required />
                        </div>
                    </div>
                </div>

                {/* Specs */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <h2 className="font-bold text-slate-700 mb-4">Specifications</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><Label text="Kilometers Driven (km)" error={errors.kilometersDriven} required />
                            <input className={inputCls} type="number" value={form.kilometersDriven} onChange={(e) => set("kilometersDriven", e.target.value)} required /></div>
                        <div><Label text="Mileage (km/l)" error={errors.mileage} required />
                            <input className={inputCls} type="number" min="1" step="0.1" value={form.mileage} onChange={(e) => set("mileage", e.target.value)} required /></div>
                        {[["Fuel Type", "fuelType", FUEL_TYPES], ["Transmission", "transmission", TRANSMISSIONS], ["Condition", "condition", CONDITIONS], ["Body Type", "bodyType", BODY_TYPES]].map(([label, key, opts]) => (
                            <div key={key}><Label text={label} required />
                                <select className={inputCls} value={form[key]} onChange={(e) => set(key, e.target.value)} required>
                                    {opts.map((o) => <option key={o}>{o}</option>)}
                                </select>
                            </div>
                        ))}
                        <div><Label text="Color" error={errors.color} required /><input className={inputCls} value={form.color} onChange={(e) => set("color", e.target.value)} placeholder="e.g. White" required /></div>
                        <div><Label text="No. of Owners" error={errors.numberOfOwners} required /><input className={inputCls} type="number" min="1" max="10" value={form.numberOfOwners} onChange={(e) => set("numberOfOwners", e.target.value)} required /></div>
                        <div><Label text="Engine CC" error={errors.engineCC} required /><input className={inputCls} type="number" min="1" value={form.engineCC} onChange={(e) => set("engineCC", e.target.value)} placeholder="e.g. 1500" required /></div>
                    </div>
                </div>

                {/* Pricing */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-700">Pricing</h2>
                        <button type="button" onClick={() => setShowPredictor((p) => !p)}
                            className="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50 transition-all">
                            {showPredictor ? "Hide" : "🔮 AI Price Predictor"}
                        </button>
                    </div>
                    {showPredictor && (
                        <div className="mb-5">
                            <PricePredictor
                                prefillData={{ make: form.make, model: form.model, year: form.year, kilometersDriven: form.kilometersDriven, mileage: form.mileage, fuelType: form.fuelType, transmission: form.transmission, condition: form.condition }}
                                onPriceSelected={(price) => { set("price", String(price)); setShowPredictor(false); }}
                            />
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div><Label text="Price" error={errors.price} required />
                            <input className={inputCls} type="number" value={form.price} onChange={(e) => set("price", e.target.value)} required /></div>
                        <div><Label text="Currency" required />
                            <select className={inputCls} value={form.currency} onChange={(e) => set("currency", e.target.value)} required>
                                {["INR", "USD", "EUR", "GBP"].map((c) => <option key={c}>{c}</option>)}
                            </select></div>
                    </div>
                    <label className="flex items-center gap-2 mt-3 text-sm text-slate-600 cursor-pointer">
                        <input type="checkbox" checked={form.priceNegotiable} onChange={(e) => set("priceNegotiable", e.target.checked)} className="rounded" />
                        Price is negotiable
                    </label>
                </div>

                {/* Location */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <h2 className="font-bold text-slate-700 mb-4">Location</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><Label text="City" error={errors["location.city"]} required />
                            <input className={inputCls} value={form["location.city"]} onChange={(e) => set("location.city", e.target.value)} placeholder="e.g. Mumbai" required /></div>
                        <div><Label text="State" error={errors["location.state"]} required />
                            <input className={inputCls} value={form["location.state"]} onChange={(e) => set("location.state", e.target.value)} required /></div>
                    </div>
                </div>

                {/* Description */}
                <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-700">Description</h2>
                        <button type="button" onClick={handleGenerateDesc} disabled={genLoading || !form.make}
                            className="text-xs text-blue-600 border border-blue-200 px-3 py-1 rounded-lg hover:bg-blue-50 disabled:opacity-40 transition-all">
                            {genLoading ? "Generating..." : "✨ Generate with AI"}
                        </button>
                    </div>
                    <Label text="Description" error={errors.description} required />
                    <textarea className={`${inputCls} resize-none`} rows={4} value={form.description}
                        onChange={(e) => set("description", e.target.value)}
                        placeholder="Describe the car's condition, history, and features..." required />
                    <div className="mt-3"><Label text="Features (comma-separated)" />
                        <input className={inputCls} value={form.features} onChange={(e) => set("features", e.target.value)}
                            placeholder="e.g. Sunroof, ABS, Reverse Camera" /></div>
                </div>

                {submitError && <p className="text-sm text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl">⚠ {submitError}</p>}

                <button type="submit" disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 rounded-2xl transition-all text-sm">
                    {submitting ? "Submitting..." : "Submit Listing for Approval"}
                </button>
            </form>
        </div>
    );
}
