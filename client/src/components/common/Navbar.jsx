import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const navLinkClass = ({ isActive }) =>
        `text-sm font-medium transition-colors ${isActive ? "text-blue-600" : "text-slate-600 hover:text-slate-900"}`;

    return (
        <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2">
                    <span className="text-2xl">🚗</span>
                    <span className="font-extrabold text-slate-900 text-lg tracking-tight">AutoMart</span>
                </Link>

                {/* Nav links */}
                <nav className="hidden md:flex items-center gap-6">
                    <NavLink to="/browse" className={navLinkClass}>Browse Cars</NavLink>
                    {isAuthenticated && user?.role === "seller" && (
                        <NavLink to="/seller/dashboard" className={navLinkClass}>My Listings</NavLink>
                    )}
                    {isAuthenticated && user?.role === "admin" && (
                        <NavLink to="/admin/dashboard" className={navLinkClass}>Admin</NavLink>
                    )}
                </nav>

                {/* Auth actions */}
                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <>
                            <span className="hidden sm:block text-sm text-slate-500">
                                Hi, {user?.name?.split(" ")[0]}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-1.5 text-sm font-medium text-red-600 border border-red-200 rounded-lg hover:bg-red-50 transition-all"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="px-4 py-1.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
