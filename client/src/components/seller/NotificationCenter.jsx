import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { getSellerNotifications, markAllNotificationsRead } from "../../api/notificationApi";
import { timeAgo, truncate } from "../../utils/helpers";

export default function NotificationCenter() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [markingAllRead, setMarkingAllRead] = useState(false);

    const loadNotifications = useCallback(async () => {
        try {
            const res = await getSellerNotifications(20);
            setNotifications(res.data.notifications || []);
            setUnreadCount(res.data.unreadCount || 0);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load notifications");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadNotifications();
        const interval = setInterval(loadNotifications, 30000);
        return () => clearInterval(interval);
    }, [loadNotifications]);

    const handleMarkAllRead = async () => {
        setMarkingAllRead(true);
        try {
            await markAllNotificationsRead();
            setNotifications((prev) =>
                prev.map((item) => ({ ...item, isRead: true, readAt: item.readAt || new Date().toISOString() }))
            );
            setUnreadCount(0);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to mark notifications as read");
        } finally {
            setMarkingAllRead(false);
        }
    };

    return (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
                <div>
                    <h2 className="font-bold text-slate-800">Notification Center</h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                        {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                    </p>
                </div>
                {unreadCount > 0 && (
                    <button
                        onClick={handleMarkAllRead}
                        disabled={markingAllRead}
                        className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-60 transition-all"
                    >
                        {markingAllRead ? "Marking..." : "Mark all read"}
                    </button>
                )}
            </div>

            <div className="p-4">
                {loading ? (
                    <p className="text-sm text-slate-500">Loading notifications...</p>
                ) : error ? (
                    <p className="text-xs text-red-600 bg-red-50 p-3 rounded-lg">⚠ {error}</p>
                ) : notifications.length === 0 ? (
                    <p className="text-sm text-slate-400 py-2">No notifications yet.</p>
                ) : (
                    <div className="space-y-2.5">
                        {notifications.map((item) => (
                            <div
                                key={item._id}
                                className={`rounded-xl border p-3 ${item.isRead ? "border-slate-100 bg-white" : "border-blue-200 bg-blue-50/60"}`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                                        <p className="text-xs text-slate-600 mt-0.5">{truncate(item.message, 130)}</p>
                                        {item.car?._id && (
                                            <Link
                                                to={`/cars/${item.car._id}`}
                                                className="text-xs text-blue-600 hover:text-blue-700 mt-1 inline-block"
                                            >
                                                View listing
                                            </Link>
                                        )}
                                    </div>
                                    {!item.isRead && (
                                        <span className="w-2 h-2 mt-1 rounded-full bg-blue-500 flex-shrink-0" />
                                    )}
                                </div>
                                <p className="text-[11px] text-slate-400 mt-2">{timeAgo(item.createdAt)}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
