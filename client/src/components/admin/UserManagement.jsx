import { useEffect, useState } from "react";
import api from "../../api/axiosInstance";
import Spinner from "../common/Spinner";
import { timeAgo } from "../../utils/helpers";

const ROLE_STYLES = {
    buyer: "bg-blue-100 text-blue-700",
    seller: "bg-violet-100 text-violet-700",
    admin: "bg-rose-100 text-rose-700",
};

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("");
    const [actionId, setActionId] = useState(null);

    const load = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            if (role) params.set("role", role);
            const res = await api.get(`/admin/users?${params}`);
            setUsers(res.data.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [role]);

    const handleSearch = (e) => { e.preventDefault(); load(); };

    const toggleActive = async (user) => {
        setActionId(user._id);
        try {
            const res = await api.patch(`/admin/users/${user._id}/toggle-active`);
            setUsers((prev) => prev.map((u) => u._id === user._id ? { ...u, isActive: res.data.data.isActive } : u));
        } catch (err) { alert(err.response?.data?.message || "Action failed"); }
        finally { setActionId(null); }
    };

    return (
        <div className="space-y-5">
            <h2 className="font-bold text-slate-800 text-lg">User Management</h2>

            <form onSubmit={handleSearch} className="flex gap-3">
                <input value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <select value={role} onChange={(e) => setRole(e.target.value)}
                    className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="">All Roles</option>
                    <option value="buyer">Buyer</option>
                    <option value="seller">Seller</option>
                    <option value="admin">Admin</option>
                </select>
                <button type="submit" className="bg-slate-800 text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-slate-700 transition-all">
                    Search
                </button>
            </form>

            {loading ? <Spinner className="py-12" /> : (
                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">User</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Role</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Joined</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Status</th>
                                <th className="px-5 py-3 text-left font-semibold text-slate-600">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                    <td className="px-5 py-3">
                                        <p className="font-medium text-slate-800">{user.name}</p>
                                        <p className="text-xs text-slate-400">{user.email}</p>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${ROLE_STYLES[user.role] || ""}`}>{user.role}</span>
                                    </td>
                                    <td className="px-5 py-3 text-slate-400">{timeAgo(user.createdAt)}</td>
                                    <td className="px-5 py-3">
                                        <span className={`text-xs font-medium ${user.isActive ? "text-emerald-600" : "text-red-500"}`}>
                                            {user.isActive ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        {user.role !== "admin" && (
                                            <button disabled={actionId === user._id}
                                                onClick={() => toggleActive(user)}
                                                className={`text-xs font-medium px-3 py-1 rounded-lg transition-all disabled:opacity-50
                                                    ${user.isActive ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}>
                                                {user.isActive ? "Deactivate" : "Activate"}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {users.length === 0 && <p className="text-slate-400 text-sm text-center py-8">No users found.</p>}
                </div>
            )}
        </div>
    );
}
