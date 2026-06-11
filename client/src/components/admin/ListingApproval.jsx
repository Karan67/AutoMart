import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import Spinner from "../common/Spinner";
import { formatCurrency, timeAgo } from "../../utils/helpers";

const STATUS_STYLES = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-emerald-100 text-emerald-700",
    rejected: "bg-red-100 text-red-700",
};

export default function ListingApproval() {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionId, setActionId] = useState(null);
    const [filter, setFilter] = useState("pending");

    const load = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/admin/listings?status=${filter}&limit=50`);
            setListings(res.data.data);
        } catch (err) {
            console.error(err);
        } finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [filter]);

    const act = async (id, action, reason = "") => {
        setActionId(id);
        try {
            await api.patch(`/admin/listings/${id}/${action}`, { notes: reason, reason });
            setListings((prev) => prev.filter((l) => l._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || "Action failed");
        } finally { setActionId(null); }
    };

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <h2 className="font-bold text-slate-800 text-lg">Listing Approval</h2>
                <div className="flex gap-2">
                    {["pending", "approved", "rejected"].map((s) => (
                        <button key={s} onClick={() => setFilter(s)}
                            className={`px-3 py-1 text-xs font-semibold rounded-full capitalize transition-all
                ${filter === s ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? <Spinner size="lg" className="py-16" /> : listings.length === 0 ? (
                <p className="text-slate-400 text-sm text-center py-10">No {filter} listings.</p>
            ) : (
                <div className="space-y-3">
                    {listings.map((car) => (
                        <div key={car._id} className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-slate-800">{car.year} {car.make} {car.model}</p>
                                    <p className="text-sm text-blue-600 font-semibold">{formatCurrency(car.price, car.currency)}</p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        By {car.seller?.name} · {car.location?.city} · {timeAgo(car.createdAt)}
                                    </p>
                                    <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[car.status] || "bg-slate-100 text-slate-600"}`}>
                                        {car.status}
                                    </span>
                                </div>
                                {car.status === "pending" && (
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button disabled={actionId === car._id} onClick={() => act(car._id, "approve")}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-all">
                                            Approve
                                        </button>
                                        <button disabled={actionId === car._id}
                                            onClick={() => { const r = prompt("Reason for rejection:"); if (r !== null) act(car._id, "reject", r); }}
                                            className="bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold px-3 py-1.5 rounded-lg disabled:opacity-50 transition-all">
                                            Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
