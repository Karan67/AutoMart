import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCars } from "../../hooks/useCars";
import Spinner from "../common/Spinner";
import { formatCurrency, timeAgo } from "../../utils/helpers";

const STATUS_STYLES = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    sold: "bg-slate-100 text-slate-600",
    archived: "bg-slate-100 text-slate-500",
};

export default function ManageListings() {
    const { cars, loading, error, fetchMyListings, removeCar } = useCars();

    useEffect(() => { fetchMyListings(); }, [fetchMyListings]);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
        await removeCar(id);
    };

    if (loading) return <Spinner size="lg" className="py-20" />;
    if (error) return <p className="text-red-600 text-sm p-4">⚠ {error}</p>;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-800 text-lg">Manage Listings</h2>
                <Link to="/seller/new-listing" className="bg-blue-600 text-white text-sm font-medium px-4 py-1.5 rounded-lg hover:bg-blue-700 transition-all">
                    + New Listing
                </Link>
            </div>

            {cars.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-10">No listings yet.</p>
            ) : (
                <div className="space-y-3">
                    {cars.map((car) => (
                        <div key={car._id} className="bg-white border border-slate-100 rounded-xl p-4 flex items-center gap-4 shadow-sm">
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-slate-800 truncate">{car.year} {car.make} {car.model}</p>
                                <p className="text-xs text-slate-400">{car.location?.city} · {timeAgo(car.createdAt)}</p>
                            </div>
                            <p className="font-bold text-blue-600 text-sm flex-shrink-0">{formatCurrency(car.price, car.currency)}</p>
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize flex-shrink-0 ${STATUS_STYLES[car.status] || ""}`}>
                                {car.status}
                            </span>
                            <button
                                onClick={() => handleDelete(car._id, `${car.year} ${car.make} ${car.model}`)}
                                className="text-xs text-red-500 hover:text-red-700 flex-shrink-0 transition-colors"
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
