import { useState } from "react";
import { predictCarPrice } from "../../api/ollamaApi";

const formatCurrency = (value, currency = "INR") => {
    try {
        return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
    } catch {
        return `${currency} ${value?.toLocaleString()}`;
    }
};

const getVerdict = (listedPrice, predictedPrice) => {
    const diff = ((listedPrice - predictedPrice) / predictedPrice) * 100;
    if (diff > 15) return { label: "Overpriced", color: "red", icon: "📈", tip: "Listed well above market value. Negotiate hard." };
    if (diff > 5) return { label: "Slightly High", color: "orange", icon: "⚠️", tip: "A bit above market. Some room to negotiate." };
    if (diff >= -5) return { label: "Fair Price", color: "green", icon: "✅", tip: "This price aligns with market value." };
    if (diff >= -15) return { label: "Good Deal", color: "blue", icon: "👍", tip: "Below market value — a solid opportunity." };
    return { label: "Great Deal", color: "emerald", icon: "🔥", tip: "Significantly below market price!" };
};

const colorMap = {
    red: "bg-red-50 border-red-200 text-red-700",
    orange: "bg-orange-50 border-orange-200 text-orange-700",
    green: "bg-emerald-50 border-emerald-200 text-emerald-700",
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    emerald: "bg-emerald-50 border-emerald-200 text-emerald-800",
};

export default function FairPriceChecker({ car }) {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const check = async () => {
        setLoading(true);
        setError(null);
        try {
            const prediction = await predictCarPrice({
                make: car.make,
                model: car.model,
                year: car.year,
                kilometersDriven: car.kilometersDriven,
                mileage: car.mileage,
                fuelType: car.fuelType,
                transmission: car.transmission,
                condition: car.condition,
                bodyType: car.bodyType,
                numberOfOwners: car.numberOfOwners,
                engineCC: car.engineCC,
                location: car.location?.city,
                currency: car.currency || "INR",
            });
            setResult(prediction);
        } catch (err) {
            setError(err.response?.data?.message || "Could not connect to AI service");
        } finally {
            setLoading(false);
        }
    };

    const verdict = result ? getVerdict(car.price, result.predicted_price) : null;

    return (
        <div className="border border-dashed border-blue-300 bg-blue-50/50 rounded-xl p-5">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm">🤖</div>
                <div>
                    <h3 className="font-bold text-slate-800 text-sm">AI Fair Price Check</h3>
                    <p className="text-xs text-slate-500">Powered by Ollama — runs locally on seller's server</p>
                </div>
            </div>

            {!result && !loading && (
                <button
                    onClick={check}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold 
            rounded-lg transition-all flex items-center justify-center gap-2"
                >
                    <span>🔍</span> Check Fair Market Price
                </button>
            )}

            {loading && (
                <div className="flex items-center justify-center gap-3 py-4 text-sm text-slate-500">
                    <div className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                    Consulting AI appraiser...
                </div>
            )}

            {error && (
                <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg mt-2">⚠ {error}</p>
            )}

            {result && verdict && (
                <div className="space-y-3">
                    {/* Verdict badge */}
                    <div className={`flex items-center gap-3 p-3 rounded-lg border ${colorMap[verdict.color]}`}>
                        <span className="text-2xl">{verdict.icon}</span>
                        <div>
                            <p className="font-bold text-sm">{verdict.label}</p>
                            <p className="text-xs opacity-80">{verdict.tip}</p>
                        </div>
                    </div>

                    {/* Price comparison */}
                    <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                            <p className="text-xs text-slate-500 mb-1">Listed Price</p>
                            <p className="font-bold text-slate-800 text-sm">{formatCurrency(car.price, car.currency)}</p>
                        </div>
                        <div className="bg-white border border-blue-200 rounded-lg p-3">
                            <p className="text-xs text-blue-500 mb-1">AI Estimate</p>
                            <p className="font-bold text-blue-700 text-sm">{formatCurrency(result.predicted_price, car.currency)}</p>
                        </div>
                    </div>

                    <p className="text-xs text-slate-400 text-center">
                        Range: {formatCurrency(result.price_range?.min, car.currency)} – {formatCurrency(result.price_range?.max, car.currency)}
                    </p>

                    <button
                        onClick={() => { setResult(null); setError(null); }}
                        className="w-full text-xs text-slate-400 hover:text-slate-600 py-1 transition-colors"
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
}