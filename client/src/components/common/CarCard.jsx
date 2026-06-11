import { Link } from "react-router-dom";
import { formatCurrency, timeAgo, getPrimaryImage } from "../../utils/helpers";

const PLACEHOLDER = "https://placehold.co/400x260/e2e8f0/94a3b8?text=No+Image";

export default function CarCard({ car }) {
    const image = getPrimaryImage(car) || PLACEHOLDER;
    const fuelIcons = { Petrol: "⛽", Diesel: "🛢️", Electric: "⚡", Hybrid: "🌿", CNG: "💨", LPG: "🔵" };

    return (
        <Link
            to={`/cars/${car._id}`}
            className="group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md overflow-hidden transition-all duration-200 hover:-translate-y-0.5 flex flex-col"
        >
            {/* Image */}
            <div className="relative h-44 overflow-hidden bg-slate-100">
                <img
                    src={image}
                    alt={`${car.year} ${car.make} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.src = PLACEHOLDER; }}
                />
                {car.isFeatured && (
                    <span className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">
                        ⭐ Featured
                    </span>
                )}
                <span className="absolute top-2 right-2 bg-white/90 backdrop-blur text-slate-700 text-xs font-medium px-2 py-0.5 rounded-full border border-slate-200">
                    {car.condition}
                </span>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold text-slate-800 text-base leading-tight mb-1">
                    {car.year} {car.make} {car.model}
                </h3>
                {car.variant && (
                    <p className="text-xs text-slate-400 mb-2">{car.variant}</p>
                )}

                <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {fuelIcons[car.fuelType]} {car.fuelType}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        ⚙️ {car.transmission}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        🏁 {car.kilometersDriven?.toLocaleString()} km
                    </span>
                </div>

                <div className="mt-auto flex items-end justify-between">
                    <div>
                        <p className="text-lg font-extrabold text-blue-600">
                            {formatCurrency(car.price, car.currency)}
                        </p>
                        <p className="text-xs text-slate-400">{car.location?.city} · {timeAgo(car.createdAt)}</p>
                    </div>
                    {car.priceNegotiable && (
                        <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">
                            Negotiable
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}
