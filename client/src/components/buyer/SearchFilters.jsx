import { useState } from "react";

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"];
const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Semi-Automatic"];
const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"];
const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Coupe", "Convertible", "Truck", "Van", "Wagon"];

const CURRENT_YEAR = new Date().getFullYear();

const initialFilters = {
    search: "", make: "", fuelType: "", transmission: "",
    condition: "", bodyType: "", city: "",
    minPrice: "", maxPrice: "", minYear: "", maxYear: "",
    sortBy: "createdAt", sortOrder: "desc",
};

export default function SearchFilters({ onFilter }) {
    const [form, setForm] = useState(initialFilters);

    const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const apply = () => {
        const active = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ""));
        onFilter(active);
    };

    const reset = () => { setForm(initialFilters); onFilter({}); };

    const Field = ({ label, children }) => (
        <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{label}</label>
            {children}
        </div>
    );

    const inputCls = "w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";

    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800">Filters</h2>

            <Field label="Search">
                <input className={inputCls} placeholder="Make, model, keyword..."
                    value={form.search} onChange={(e) => set("search", e.target.value)} />
            </Field>

            <Field label="Fuel Type">
                <select className={inputCls} value={form.fuelType} onChange={(e) => set("fuelType", e.target.value)}>
                    <option value="">All</option>
                    {FUEL_TYPES.map((f) => <option key={f}>{f}</option>)}
                </select>
            </Field>

            <Field label="Transmission">
                <select className={inputCls} value={form.transmission} onChange={(e) => set("transmission", e.target.value)}>
                    <option value="">All</option>
                    {TRANSMISSIONS.map((t) => <option key={t}>{t}</option>)}
                </select>
            </Field>

            <Field label="Condition">
                <select className={inputCls} value={form.condition} onChange={(e) => set("condition", e.target.value)}>
                    <option value="">All</option>
                    {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
                </select>
            </Field>

            <Field label="Body Type">
                <select className={inputCls} value={form.bodyType} onChange={(e) => set("bodyType", e.target.value)}>
                    <option value="">All</option>
                    {BODY_TYPES.map((b) => <option key={b}>{b}</option>)}
                </select>
            </Field>

            <Field label="City">
                <input className={inputCls} placeholder="e.g. Mumbai" value={form.city}
                    onChange={(e) => set("city", e.target.value)} />
            </Field>

            <Field label="Price Range (₹)">
                <div className="flex gap-2">
                    <input className={inputCls} type="number" placeholder="Min" value={form.minPrice}
                        onChange={(e) => set("minPrice", e.target.value)} />
                    <input className={inputCls} type="number" placeholder="Max" value={form.maxPrice}
                        onChange={(e) => set("maxPrice", e.target.value)} />
                </div>
            </Field>

            <Field label="Year Range">
                <div className="flex gap-2">
                    <input className={inputCls} type="number" placeholder="From" min="1980" max={CURRENT_YEAR}
                        value={form.minYear} onChange={(e) => set("minYear", e.target.value)} />
                    <input className={inputCls} type="number" placeholder="To" min="1980" max={CURRENT_YEAR}
                        value={form.maxYear} onChange={(e) => set("maxYear", e.target.value)} />
                </div>
            </Field>

            <div className="flex gap-2 pt-2">
                <button onClick={apply}
                    className="flex-1 bg-blue-600 text-white text-sm font-semibold py-2 rounded-lg hover:bg-blue-700 transition-all">
                    Apply
                </button>
                <button onClick={reset}
                    className="flex-1 border border-slate-200 text-slate-600 text-sm py-2 rounded-lg hover:bg-slate-50 transition-all">
                    Reset
                </button>
            </div>
        </div>
    );
}
