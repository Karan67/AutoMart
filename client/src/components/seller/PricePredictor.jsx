// client/src/components/seller/PricePredictor.jsx
import { useState, useCallback } from "react";
import { predictCarPrice } from "../../api/ollamaApi";

// ── Constants ──────────────────────────────────────────────────
const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"];
const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Semi-Automatic"];
const CONDITIONS = ["Excellent", "Good", "Fair", "Poor"];
const BODY_TYPES = ["Sedan", "SUV", "Hatchback", "Coupe", "Convertible", "Truck", "Van", "Wagon"];
const CURRENCIES = ["INR", "USD", "EUR", "GBP"];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1979 }, (_, i) => CURRENT_YEAR - i);

const INITIAL_FORM = {
    make: "",
    model: "",
    year: String(CURRENT_YEAR - 3),
    kilometersDriven: "",
    mileage: "",
    fuelType: "Petrol",
    transmission: "Manual",
    condition: "Good",
    bodyType: "Sedan",
    color: "",
    numberOfOwners: "1",
    engineCC: "",
    location: "",
    currency: "INR",
};

// ── Formatters ─────────────────────────────────────────────────
const formatCurrency = (value, currency) => {
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(value);
    } catch {
        return `${currency} ${value?.toLocaleString()}`;
    }
};

// ── Sub-components ─────────────────────────────────────────────

const FormField = ({ label, required, error, children }) => (
    <div className="space-y-1">
        <label className="block text-sm font-semibold text-slate-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {children}
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
);

const Select = ({ value, onChange, options, placeholder, className = "" }) => (
    <select
        value={value}
        onChange={onChange}
        className={`w-full px-3 py-2.5 border border-slate-200 rounded-lg bg-white text-slate-800 
      text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent 
      transition-all cursor-pointer ${className}`}
    >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) =>
            typeof opt === "string" ? (
                <option key={opt} value={opt}>{opt}</option>
            ) : (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
            )
        )}
    </select>
);

const Input = ({ value, onChange, placeholder, type = "text", min, max, className = "" }) => (
    <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        min={min}
        max={max}
        className={`w-full px-3 py-2.5 border border-slate-200 rounded-lg bg-white text-slate-800 
      text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent 
      transition-all placeholder:text-slate-400 ${className}`}
    />
);

const ConfidencePill = ({ level }) => {
    const styles = {
        High: "bg-emerald-100 text-emerald-700 border-emerald-200",
        Medium: "bg-amber-100 text-amber-700 border-amber-200",
        Low: "bg-rose-100 text-rose-700 border-rose-200",
    };
    const icons = { High: "●", Medium: "◑", Low: "○" };
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${styles[level] || styles.Medium}`}>
            <span>{icons[level]}</span>
            {level} Confidence
        </span>
    );
};

const PriceCard = ({ result, currency }) => (
    <div className="mt-6 animate-fade-in">
        {/* Main price display */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-6 text-white shadow-lg shadow-blue-200">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <p className="text-blue-200 text-sm font-medium uppercase tracking-wider mb-1">
                        AI Price Estimate
                    </p>
                    <p className="text-4xl font-bold tracking-tight">
                        {formatCurrency(result.predicted_price, currency)}
                    </p>
                </div>
                <div className="bg-white/20 rounded-xl p-3">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.347.216A8 8 0 0112 21a8 8 0 01-4.766-1.545l-.347-.216z" />
                    </svg>
                </div>
            </div>

            {/* Price range bar */}
            <div className="mb-4">
                <div className="flex justify-between text-xs text-blue-200 mb-1">
                    <span>Conservative: {formatCurrency(result.price_range?.min, currency)}</span>
                    <span>Optimistic: {formatCurrency(result.price_range?.max, currency)}</span>
                </div>
                <div className="relative h-2 bg-blue-900/50 rounded-full">
                    <div className="absolute inset-y-0 left-[20%] right-[20%] bg-white/50 rounded-full" />
                    <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 h-3 -top-0.5 bg-white rounded-full shadow" />
                </div>
            </div>

            <ConfidencePill level={result.confidence} />
        </div>

        {/* Reasoning section */}
        <div className="mt-4 bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
            <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                <span className="text-blue-500">💡</span> AI Analysis
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">{result.reasoning}</p>

            {result.depreciation_note && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 mb-1">Depreciation Note</p>
                    <p className="text-sm text-slate-600">{result.depreciation_note}</p>
                </div>
            )}
        </div>

        {/* Market Tips */}
        {result.market_tips?.length > 0 && (
            <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl p-5">
                <h4 className="text-sm font-bold text-amber-800 mb-3 flex items-center gap-2">
                    <span>📌</span> Seller Tips
                </h4>
                <ul className="space-y-2">
                    {result.market_tips.map((tip, idx) => (
                        <li key={idx} className="text-sm text-amber-700 flex items-start gap-2">
                            <span className="text-amber-400 mt-0.5 flex-shrink-0">→</span>
                            {tip}
                        </li>
                    ))}
                </ul>
            </div>
        )}

        <p className="text-center text-xs text-slate-400 mt-4">
            Powered by Ollama ({result.model_used}) · {new Date(result.generated_at).toLocaleTimeString()}
        </p>
    </div>
);

const LoadingState = () => (
    <div className="mt-6 flex flex-col items-center justify-center py-12 text-center">
        <div className="relative mb-6">
            <div className="w-16 h-16 border-4 border-blue-100 rounded-full animate-spin border-t-blue-600" />
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl">🤖</span>
            </div>
        </div>
        <h3 className="font-bold text-slate-700 mb-1">Analyzing with Ollama AI</h3>
        <p className="text-sm text-slate-400 max-w-48 leading-relaxed">
            Evaluating market trends and depreciation factors...
        </p>
        <div className="mt-4 flex gap-1.5">
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                />
            ))}
        </div>
    </div>
);

// ── MAIN COMPONENT ─────────────────────────────────────────────
export default function PricePredictor({ prefillData = null, onPriceSelected = null }) {
    const [form, setForm] = useState({ ...INITIAL_FORM, ...prefillData });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [apiError, setApiError] = useState(null);

    const setField = useCallback((field, value) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    }, []);

    const validate = () => {
        const newErrors = {};
        if (!form.make.trim()) newErrors.make = "Make is required";
        if (!form.model.trim()) newErrors.model = "Model is required";
        if (!form.year) newErrors.year = "Year is required";
        if (!form.kilometersDriven || Number(form.kilometersDriven) < 0) newErrors.kilometersDriven = "Valid kilometers driven required";
        if (!form.mileage || Number(form.mileage) <= 0) newErrors.mileage = "Valid mileage (km/l) required";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handlePredict = async () => {
        if (!validate()) return;
        setLoading(true);
        setResult(null);
        setApiError(null);

        try {
            const prediction = await predictCarPrice({
                ...form,
                year: Number(form.year),
                kilometersDriven: Number(form.kilometersDriven),
                mileage: Number(form.mileage),
                numberOfOwners: form.numberOfOwners ? Number(form.numberOfOwners) : undefined,
                engineCC: form.engineCC ? Number(form.engineCC) : undefined,
            });
            setResult(prediction);
        } catch (err) {
            const msg = err.response?.data?.message || err.message || "Prediction failed";
            setApiError(msg);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setForm({ ...INITIAL_FORM });
        setResult(null);
        setApiError(null);
        setErrors({});
    };

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white text-lg flex-shrink-0">
                        🔮
                    </div>
                    <div>
                        <h2 className="text-white font-bold text-lg">AI Price Predictor</h2>
                        <p className="text-slate-400 text-xs">
                            Powered by Ollama · Local AI · No data leaves your machine
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6">
                {/* Form Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Make */}
                    <FormField label="Car Make" required error={errors.make}>
                        <Input
                            value={form.make}
                            onChange={(e) => setField("make", e.target.value)}
                            placeholder="e.g. Toyota, Honda, Maruti"
                        />
                    </FormField>

                    {/* Model */}
                    <FormField label="Car Model" required error={errors.model}>
                        <Input
                            value={form.model}
                            onChange={(e) => setField("model", e.target.value)}
                            placeholder="e.g. Innova Crysta, City"
                        />
                    </FormField>

                    {/* Year */}
                    <FormField label="Year of Manufacture" required error={errors.year}>
                        <Select
                            value={form.year}
                            onChange={(e) => setField("year", e.target.value)}
                            options={YEARS.map((y) => ({ value: String(y), label: String(y) }))}
                        />
                    </FormField>

                    {/* Kilometers Driven */}
                    <FormField label="Kilometers Driven (km)" required error={errors.kilometersDriven}>
                        <Input
                            type="number"
                            value={form.kilometersDriven}
                            onChange={(e) => setField("kilometersDriven", e.target.value)}
                            placeholder="e.g. 45000"
                            min="0"
                        />
                    </FormField>

                    <FormField label="Mileage (km/l)" required error={errors.mileage}>
                        <Input
                            type="number"
                            value={form.mileage}
                            onChange={(e) => setField("mileage", e.target.value)}
                            placeholder="e.g. 18.5"
                            min="1"
                        />
                    </FormField>

                    {/* Fuel Type */}
                    <FormField label="Fuel Type" required>
                        <Select
                            value={form.fuelType}
                            onChange={(e) => setField("fuelType", e.target.value)}
                            options={FUEL_TYPES}
                        />
                    </FormField>

                    {/* Transmission */}
                    <FormField label="Transmission" required>
                        <Select
                            value={form.transmission}
                            onChange={(e) => setField("transmission", e.target.value)}
                            options={TRANSMISSIONS}
                        />
                    </FormField>

                    {/* Condition */}
                    <FormField label="Overall Condition" required>
                        <Select
                            value={form.condition}
                            onChange={(e) => setField("condition", e.target.value)}
                            options={CONDITIONS}
                        />
                    </FormField>

                    {/* Body Type */}
                    <FormField label="Body Type">
                        <Select
                            value={form.bodyType}
                            onChange={(e) => setField("bodyType", e.target.value)}
                            options={BODY_TYPES}
                        />
                    </FormField>

                    {/* Number of Owners */}
                    <FormField label="Number of Previous Owners">
                        <Input
                            type="number"
                            value={form.numberOfOwners}
                            onChange={(e) => setField("numberOfOwners", e.target.value)}
                            placeholder="1"
                            min="1"
                            max="10"
                        />
                    </FormField>

                    {/* Engine CC */}
                    <FormField label="Engine Displacement (cc)">
                        <Input
                            type="number"
                            value={form.engineCC}
                            onChange={(e) => setField("engineCC", e.target.value)}
                            placeholder="e.g. 1500"
                            min="50"
                        />
                    </FormField>

                    {/* Location */}
                    <FormField label="City / Location">
                        <Input
                            value={form.location}
                            onChange={(e) => setField("location", e.target.value)}
                            placeholder="e.g. Mumbai, Delhi"
                        />
                    </FormField>

                    {/* Currency */}
                    <FormField label="Price Currency">
                        <Select
                            value={form.currency}
                            onChange={(e) => setField("currency", e.target.value)}
                            options={CURRENCIES}
                        />
                    </FormField>
                </div>

                {/* Error Banner */}
                {apiError && (
                    <div className="mt-5 flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                        <span className="text-red-500 text-lg flex-shrink-0">⚠</span>
                        <div>
                            <p className="text-sm font-semibold text-red-700">Prediction Failed</p>
                            <p className="text-xs text-red-600 mt-0.5">{apiError}</p>
                            {apiError.toLowerCase().includes("ollama") && (
                                <p className="text-xs text-red-500 mt-1">
                                    Tip: Make sure Ollama is running →{" "}
                                    <code className="bg-red-100 px-1 py-0.5 rounded font-mono">ollama serve</code>
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {/* CTA Buttons */}
                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={handlePredict}
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 
              disabled:bg-blue-300 text-white font-semibold py-3 px-6 rounded-xl
              transition-all duration-200 shadow-sm shadow-blue-200 hover:shadow-md hover:shadow-blue-200
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <span>🔮</span>
                                Predict Price with AI
                            </>
                        )}
                    </button>

                    {(result || apiError) && (
                        <button
                            onClick={handleReset}
                            className="sm:w-auto px-5 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 
                font-medium rounded-xl transition-all text-sm"
                        >
                            Reset
                        </button>
                    )}
                </div>

                {/* Loading State */}
                {loading && <LoadingState />}

                {/* Results */}
                {!loading && result && (
                    <>
                        <PriceCard result={result} currency={form.currency} />

                        {/* Use this price button (for sellers integrating with listing form) */}
                        {onPriceSelected && (
                            <button
                                onClick={() => onPriceSelected(result.predicted_price)}
                                className="mt-4 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold 
                  rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <span>✓</span>
                                Use {formatCurrency(result.predicted_price, form.currency)} as Listing Price
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
