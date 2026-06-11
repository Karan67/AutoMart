import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { login as loginApi, register as registerApi, getMe } from "../api/authApi";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // true until we check token

    // Restore session on mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            getMe()
                .then((res) => setUser(res.data))
                .catch(() => localStorage.removeItem("token"))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }

        // Listen for forced logout (e.g., 401 from API interceptor)
        const handleLogout = () => logout();
        window.addEventListener("auth:logout", handleLogout);
        return () => window.removeEventListener("auth:logout", handleLogout);
    }, []);

    const login = useCallback(async (email, password) => {
        const res = await loginApi({ email, password });
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        return res.data.user;
    }, []);

    const register = useCallback(async (formData) => {
        const res = await registerApi(formData);
        localStorage.setItem("token", res.data.token);
        setUser(res.data.user);
        return res.data.user;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem("token");
        setUser(null);
    }, []);

    const updateUser = useCallback((updatedUser) => setUser(updatedUser), []);

    return (
        <AuthContext.Provider
            value={{ user, loading, isAuthenticated: !!user, login, register, logout, updateUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
};

export default AuthContext;
