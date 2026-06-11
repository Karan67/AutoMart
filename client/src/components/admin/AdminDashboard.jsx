import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import UserManagement from "./UserManagement";
import ListingApproval from "./ListingApproval";
import SystemHealth from "./SystemHealth";
import Spinner from "../common/Spinner";

const TABS = ["Overview", "Listings", "Users", "System Health"];

const StatCard = ({ icon, label, value, sub, color = "blue" }) => {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        amber: "bg-amber-50 text-amber-600",
        emerald: "bg-emerald-50 text-emerald-600",
        violet: "bg-violet-50 text-violet-600",
    };
    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${colors[color]}`}>{icon}</div>
            <p className="text-2xl font-bold text-slate-800">{value ?? "—"}</p>
            <p className="font-medium text-slate-600 text-sm mt-0.5">{label}</p>
            {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
    );
};

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState("Overview");
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get("/admin/analytics")
            .then((r) => setAnalytics(r.data.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
                <p className="text-slate-400 text-sm mt-0.5">AutoMart Platform Management</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                {TABS.map((tab) => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all
                            ${activeTab === tab ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* Overview */}
            {activeTab === "Overview" && (
                loading ? <Spinner size="lg" className="py-16" /> : (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <StatCard icon="👥" label="Total Users" value={analytics?.users?.total} color="blue" />
                            <StatCard icon="🚗" label="Total Listings" value={analytics?.listings?.total} color="violet" />
                            <StatCard icon="⏳" label="Pending Approval" value={analytics?.listings?.pending} color="amber" />
                            <StatCard icon="💬" label="Total Inquiries" value={analytics?.inquiries?.total} color="emerald" />
                        </div>

                        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
                            <h2 className="font-bold text-slate-700 mb-4">Recent Users</h2>
                            <div className="space-y-3">
                                {analytics?.users?.recent?.map((u) => (
                                    <div key={u._id} className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-slate-800 text-sm">{u.name}</p>
                                            <p className="text-xs text-slate-400">{u.email}</p>
                                        </div>
                                        <span className="text-xs text-slate-400 capitalize bg-slate-100 px-2 py-0.5 rounded-full">{u.role}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )
            )}

            {activeTab === "Listings" && <ListingApproval />}
            {activeTab === "Users" && <UserManagement />}
            {activeTab === "System Health" && <SystemHealth />}
        </div>
    );
}
