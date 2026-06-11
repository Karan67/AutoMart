import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useCars } from "../../hooks/useCars";
import Spinner from "../common/Spinner";
import InquiryForm from "./InquiryForm";
import FairPriceChecker from "./FairPriceChecker";
import { formatCurrency, timeAgo } from "../../utils/helpers";

const PLACEHOLDER = "https://placehold.co/800x500/e2e8f0/94a3b8?text=No+Image";

export default function CarDetail() {
    const { id } = useParams();
    const { car, loading, error, fetchCarById } = useCars();

    useEffect(() => {
        if (id) fetchCarById(id);
    }, [id, fetchCarById]);

    if (loading) return <Spinner size="lg" className="py-32" />;
    if (error) return (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
            <p className="text-4xl mb-4">😕</p>
            <p className="text-slate-600">{error}</p>
            <Link to="/browse" className="mt-4 inline-block text-blue-600 hover:underline">← Back to Browse</Link>
        </div>
    );
    if (!car) return null;

    const images = car.images?.length ? car.images : [{ url: PLACEHOLDER }];
    const specs = [
        { label: "Year", value: car.year },
        { label: "Fuel", value: car.fuelType },
        { label: "Transmission", value: car.transmission },
        { label: "Kilometers Driven", value: `${car.kilometersDriven?.toLocaleString()} km` },
        { label: "Mileage", value: car.mileage ? `${car.mileage} km/l` : undefined },
        { label: "Condition", value: car.condition },
        { label: "Body Type", value: car.bodyType },
        { label: "Color", value: car.color },
        { label: "Owners", value: car.numberOfOwners },
        { label: "Engine", value: car.engineCC ? `${car.engineCC}cc` : undefined },
    ].filter((s) => s.value);

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            <Link to="/browse" className="text-sm text-blue-600 hover:underline mb-5 inline-block">
                ← Back to Browse
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: images + specs */}
                <div className="lg:col-span-2 space-y-6">
                    <img
                        src={images[0].url}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-72 sm:h-96 object-cover rounded-2xl bg-slate-100"
                        onError={(e) => { e.target.src = PLACEHOLDER; }}
                    />

                    <div className="bg-white border border-slate-100 rounded-2xl p-6">
                        <h1 className="text-2xl font-bold text-slate-900 mb-1">
                            {car.year} {car.make} {car.model} {car.variant}
                        </h1>
                        <p className="text-slate-400 text-sm mb-4">{car.location?.city} · Listed {timeAgo(car.createdAt)}</p>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                            {specs.map(({ label, value }) => (
                                <div key={label} className="bg-slate-50 rounded-xl p-3">
                                    <p className="text-xs text-slate-400 mb-0.5">{label}</p>
                                    <p className="font-semibold text-slate-800 text-sm">{value}</p>
                                </div>
                            ))}
                        </div>

                        {car.description && (
                            <div>
                                <h2 className="font-bold text-slate-700 mb-2">Description</h2>
                                <p className="text-slate-600 text-sm leading-relaxed">{car.description}</p>
                            </div>
                        )}
                    </div>

                    <FairPriceChecker car={car} />
                </div>

                {/* Right: price + inquiry */}
                <div className="space-y-5">
                    <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                        <p className="text-3xl font-extrabold text-blue-600 mb-1">
                            {formatCurrency(car.price, car.currency)}
                        </p>
                        {car.priceNegotiable && (
                            <span className="text-xs text-emerald-600 font-medium">Price is negotiable</span>
                        )}
                        <hr className="my-4 border-slate-100" />
                        <p className="text-sm font-semibold text-slate-700 mb-1">Seller</p>
                        <p className="text-sm text-slate-600">{car.seller?.name}</p>
                        {car.seller?.city && <p className="text-xs text-slate-400">{car.seller.city}</p>}
                    </div>

                    <InquiryForm carId={car._id} />
                </div>
            </div>
        </div>
    );
}
