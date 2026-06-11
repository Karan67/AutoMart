import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useCars } from "../../hooks/useCars";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../common/Spinner";
import NotificationCenter from "./NotificationCenter";
import { formatCurrency, timeAgo } from "../../utils/helpers";

const STATUS_STYLES = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
    sold: "bg-slate-100 text-slate-600",
    archived: "bg-slate-100 text-slate-500",
};

export default function SellerDashboard() {
    const { user } = useAuth();
    const { cars, loading, error, fetchMyListings } = useCars();

    useEffect(() => { fetchMyListings(); }, [fetchMyListings]);

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">My Listings</h1>
                    <p className="text-slate-400 text-sm mt-0.5">Welcome back, {user?.name}</p>
                </div>
                <Link
                    to="/seller/new-listing"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition-all"
                >
                    + New Listing
                </Link>
            </div>

            {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">⚠ {error}</div>}

            <NotificationCenter />

            {loading ? (
                <Spinner size="lg" className="py-16" />
            ) : cars.length === 0 ? (
                <div className="text-center py-20 bg-white border border-slate-100 rounded-2xl">
                    <p className="text-4xl mb-3">🚗</p>
                    <p className="font-semibold text-slate-700">No listings yet</p>
                    <p className="text-slate-400 text-sm mt-1 mb-4">Create your first car listing to get started</p>
                    <Link to="/seller/new-listing"
                        className="inline-block bg-blue-600 text-white font-medium px-5 py-2 rounded-xl text-sm hover:bg-blue-700 transition-all">
                        Create Listing
                    </Link>
                </div>
            ) : (
                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Car</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Price</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Status</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Listed</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Views</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cars.map((car) => (
                                <tr key={car._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                    <td className="px-5 py-4">
                                        <Link to={`/cars/${car._id}`} className="font-medium text-slate-800 hover:text-blue-600 transition-colors">
                                            {car.year} {car.make} {car.model}
                                        </Link>
                                        <p className="text-xs text-slate-400">{car.location?.city}</p>
                                    </td>
                                    <td className="px-5 py-4 font-semibold text-blue-600">
                                        {formatCurrency(car.price, car.currency)}
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[car.status] || ""}`}>
                                            {car.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-slate-400">{timeAgo(car.createdAt)}</td>
                                    <td className="px-5 py-4 text-slate-600">{car.views ?? 0}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
