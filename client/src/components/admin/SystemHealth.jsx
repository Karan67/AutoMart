// client/src/components/admin/SystemHealth.jsx
import { useState, useEffect, useCallback } from "react";
import { checkOllamaStatus } from "../../api/ollamaApi";
import api from "../../api/axiosInstance";

const StatusDot = ({ online }) => (
    <span className={`inline-block w-2.5 h-2.5 rounded-full ${online ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
);

const HealthCard = ({ title, icon, status, details, actionLabel, onAction }) => {
    const isOnline = status === "online" || status === "ready" || status === "connected";
    return (
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl
            ${isOnline ? "bg-emerald-50" : "bg-red-50"}`}>
                        {icon}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">{title}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <StatusDot online={isOnline} />
                            <span className={`text-xs font-medium capitalize ${isOnline ? "text-emerald-600" : "text-red-600"}`}>
                                {isOnline ? "Operational" : "Offline"}
                            </span>
                        </div>
                    </div>
                </div>
                {actionLabel && (
                    <button onClick={onAction}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium px-3 py-1.5 
              border border-blue-200 rounded-lg hover:bg-blue-50 transition-all">
                        {actionLabel}
                    </button>
                )}
            </div>

            {details && (
                <div className="space-y-2">
                    {details.map(({ label, value, mono }) => (
                        <div key={label} className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">{label}</span>
                            <span className={`font-medium text-slate-700 ${mono ? "font-mono bg-slate-100 px-2 py-0.5 rounded" : ""}`}>
                                {value ?? "—"}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default function SystemHealth() {
    const [ollamaHealth, setOllamaHealth] = useState(null);
    const [dbHealth, setDbHealth] = useState(null);
    const [serverHealth, setServerHealth] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastChecked, setLastChecked] = useState(null);

    const runHealthChecks = useCallback(async () => {
        setLoading(true);
        try {
            const [ollamaRes, serverRes] = await Promise.allSettled([
                checkOllamaStatus(),
                api.get("/health").then((r) => r.data),
            ]);

            setOllamaHealth(ollamaRes.status === "fulfilled" ? ollamaRes.value : { online: false, status: "offline" });
            setServerHealth(serverRes.status === "fulfilled" ? { online: true, ...serverRes.value } : { online: false });
            setDbHealth({ online: serverRes.status === "fulfilled", status: serverRes.status === "fulfilled" ? "connected" : "disconnected" });
        } catch {
            setOllamaHealth({ online: false });
        } finally {
            setLoading(false);
            setLastChecked(new Date());
        }
    }, []);

    useEffect(() => {
        runHealthChecks();
        const interval = setInterval(runHealthChecks, 30000); // auto-refresh every 30s
        return () => clearInterval(interval);
    }, [runHealthChecks]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">System Health</h2>
                    {lastChecked && (
                        <p className="text-xs text-slate-400 mt-0.5">
                            Last checked: {lastChecked.toLocaleTimeString()}
                        </p>
                    )}
                </div>
                <button onClick={runHealthChecks} disabled={loading}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white text-sm 
            font-medium rounded-lg hover:bg-slate-700 disabled:opacity-50 transition-all">
                    <span className={loading ? "animate-spin" : ""}>↻</span>
                    {loading ? "Checking..." : "Refresh"}
                </button>
            </div>

            {/* Overall status banner */}
            {!loading && (
                <div className={`flex items-center gap-3 px-5 py-4 rounded-xl border
          ${ollamaHealth?.online && serverHealth?.online
                        ? "bg-emerald-50 border-emerald-200"
                        : "bg-amber-50 border-amber-200"}`}>
                    <span className="text-2xl">
                        {ollamaHealth?.online && serverHealth?.online ? "✅" : "⚠️"}
                    </span>
                    <div>
                        <p className={`font-bold text-sm ${ollamaHealth?.online && serverHealth?.online ? "text-emerald-800" : "text-amber-800"}`}>
                            {ollamaHealth?.online && serverHealth?.online
                                ? "All systems operational"
                                : "One or more services need attention"}
                        </p>
                        <p className="text-xs opacity-70 mt-0.5">AutoMart Platform Status</p>
                    </div>
                </div>
            )}

            {/* Health cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <HealthCard
                    title="Ollama AI Engine"
                    icon="🤖"
                    status={ollamaHealth?.status || "offline"}
                    actionLabel={!ollamaHealth?.online ? "Setup Guide" : undefined}
                    details={ollamaHealth ? [
                        { label: "Status", value: ollamaHealth.status },
                        { label: "Model", value: ollamaHealth.model, mono: true },
                        { label: "Required Model", value: ollamaHealth.hasRequiredModel ? "Found ✓" : "Missing ✗" },
                        { label: "Available Models", value: ollamaHealth.availableModels?.length ?? 0 },
                    ] : null}
                />

                <HealthCard
                    title="API Server"
                    icon="⚡"
                    status={serverHealth?.online ? "online" : "offline"}
                    details={serverHealth ? [
                        { label: "Status", value: serverHealth.online ? "Running" : "Down" },
                        { label: "Uptime", value: serverHealth.uptime ? `${Math.floor(serverHealth.uptime)}s` : "N/A" },
                        { label: "Timestamp", value: serverHealth.timestamp ? new Date(serverHealth.timestamp).toLocaleTimeString() : "—" },
                    ] : null}
                />

                <HealthCard
                    title="Database (MongoDB)"
                    icon="🗄️"
                    status={dbHealth?.status || "disconnected"}
                    details={dbHealth ? [
                        { label: "Connection", value: dbHealth.online ? "Active" : "Failed" },
                        { label: "Type", value: "MongoDB", mono: true },
                    ] : null}
                />
            </div>

            {/* Ollama setup instructions when offline */}
            {!loading && !ollamaHealth?.online && (
                <div className="bg-slate-900 rounded-xl p-5 text-sm text-slate-300">
                    <p className="font-bold text-white mb-3 flex items-center gap-2"><span>💻</span> Start Ollama</p>
                    <div className="space-y-2 font-mono text-xs">
                        <div className="flex items-center gap-3 bg-slate-800 px-4 py-2.5 rounded-lg">
                            <span className="text-slate-500 select-none">$</span>
                            <span className="text-emerald-400">ollama serve</span>
                        </div>
                        <div className="flex items-center gap-3 bg-slate-800 px-4 py-2.5 rounded-lg">
                            <span className="text-slate-500 select-none">$</span>
                            <span className="text-emerald-400">ollama pull llama3</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
