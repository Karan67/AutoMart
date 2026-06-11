import { useState } from "react";
import PricePredictor from "../components/seller/PricePredictor";
import FairPriceChecker from "../components/buyer/FairPriceChecker";
import AutoDescriptionGenerator from "../components/seller/AutoDescriptionGenerator";

const TABS = [
    { id: "predictor", label: "🔮 Price Predictor", desc: "Get an AI-estimated market price for any car" },
    { id: "checker", label: "✅ Fair Price Checker", desc: "Check if a listed price is fair" },
    { id: "description", label: "📝 Description Generator", desc: "Auto-generate a compelling listing description" },
];

// Minimal car stub so FairPriceChecker can run standalone
const EMPTY_CAR = {
    make: "", model: "", year: "", kilometersDriven: "", mileage: "", fuelType: "Petrol",
    transmission: "Manual", condition: "Good", bodyType: "Sedan",
    numberOfOwners: 1, engineCC: "", location: { city: "" },
    price: 0, currency: "INR",
};

export default function AITools() {
    const [activeTab, setActiveTab] = useState("predictor");
    const [carForm, setCarForm] = useState(EMPTY_CAR);

    const inputCls = "w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white";
    const set = (key, val) => setCarForm((p) => ({ ...p, [key]: val }));

    return (
        <div className="max-w-4xl mx-auto px-4 py-10">
            {/* Page header */}
            <div className="text-center mb-10">
                <h1 className="text-3xl font-extrabold text-slate-900 mb-2">AI Tools</h1>
                <p className="text-slate-400 text-sm">Powered by Ollama — all AI runs locally, no data leaves your machine</p>
            </div>

            {/* Tab bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
                {TABS.map((tab) => (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 text-left px-4 py-3 rounded-xl border transition-all
                            ${activeTab === tab.id
                                ? "bg-slate-900 text-white border-slate-900 shadow-md"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"}`}>
                        <p className="font-semibold text-sm">{tab.label}</p>
                        <p className={`text-xs mt-0.5 ${activeTab === tab.id ? "text-slate-300" : "text-slate-400"}`}>{tab.desc}</p>
                    </button>
                ))}
            </div>

            {/* Tab content */}
            {activeTab === "predictor" && (
                <PricePredictor />
            )}

            {activeTab === "checker" && (
                <div className="space-y-5">
                    {/* Inline car form for standalone Fair Price Check */}
                    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                        <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0">
                                    ✅
                                </div>
                                <div>
                                    <h2 className="text-white font-bold text-lg">AI Fair Price Checker</h2>
                                    <p className="text-slate-400 text-xs">
                                        Powered by Ollama · Local AI · No data leaves your machine
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-6">
                            <h3 className="font-bold text-slate-800 mb-4">Enter Car Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                            {[["Make", "make"], ["Model", "model"]].map(([label, key]) => (
                                <div key={key}>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1">{label}</label>
                                    <input className={inputCls} placeholder={`e.g. ${key === "make" ? "Toyota" : "Innova"}`}
                                        value={carForm[key]} onChange={(e) => set(key, e.target.value)} />
                                </div>
                            ))}
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Year</label>
                                <input className={inputCls} type="number" value={carForm.year}
                                    onChange={(e) => set("year", Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Kilometers Driven (km)</label>
                                <input className={inputCls} type="number" placeholder="e.g. 45000" value={carForm.kilometersDriven}
                                    onChange={(e) => set("kilometersDriven", Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Mileage (km/l)</label>
                                <input className={inputCls} type="number" placeholder="e.g. 18.5" value={carForm.mileage}
                                    onChange={(e) => set("mileage", Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Listed Price (₹)</label>
                                <input className={inputCls} type="number" placeholder="e.g. 800000" value={carForm.price || ""}
                                    onChange={(e) => set("price", Number(e.target.value))} />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Fuel Type</label>
                                <select className={inputCls} value={carForm.fuelType} onChange={(e) => set("fuelType", e.target.value)}>
                                    {["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"].map((f) => <option key={f}>{f}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 mb-1">Condition</label>
                                <select className={inputCls} value={carForm.condition} onChange={(e) => set("condition", e.target.value)}>
                                    {["Excellent", "Good", "Fair", "Poor"].map((c) => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>
                        </div>
                    </div>
                    <FairPriceChecker car={carForm} />
                </div>
            )}

            {activeTab === "description" && (
                <AutoDescriptionGenerator />
            )}
        </div>
    );
}
