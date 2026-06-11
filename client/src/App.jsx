import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CarProvider } from "./context/CarContext";
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import Spinner from "./components/common/Spinner";

// Pages
import Home from "./pages/Home";
import BrowseCars from "./pages/BrowseCars";
import CarDetails from "./pages/CarDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SellerDashboard from "./pages/SellerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ListingForm from "./components/seller/ListingForm";
import AITools from "./pages/AITools";

// ── Route Guards ───────────────────────────────────────────────

const RequireAuth = ({ children, role }) => {
    const { isAuthenticated, user, loading } = useAuth();
    if (loading) return <Spinner size="lg" className="py-32" />;
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (role && user?.role !== role) return <Navigate to="/" replace />;
    return children;
};

// ── App Shell ──────────────────────────────────────────────────

function AppShell() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/browse" element={<BrowseCars />} />
                    <Route path="/ai-tools" element={<AITools />} />
                    <Route path="/cars/:id" element={<CarDetails />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Seller routes */}
                    <Route path="/seller/dashboard" element={
                        <RequireAuth role="seller"><SellerDashboard /></RequireAuth>
                    } />
                    <Route path="/seller/new-listing" element={
                        <RequireAuth role="seller"><ListingForm /></RequireAuth>
                    } />

                    {/* Admin routes */}
                    <Route path="/admin/dashboard" element={
                        <RequireAuth role="admin"><AdminDashboard /></RequireAuth>
                    } />

                    {/* Catch-all */}
                    <Route path="*" element={
                        <div className="text-center py-32">
                            <p className="text-5xl mb-4">404</p>
                            <p className="text-slate-500">Page not found</p>
                        </div>
                    } />
                </Routes>
            </main>
            <Footer />
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CarProvider>
                    <AppShell />
                </CarProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
