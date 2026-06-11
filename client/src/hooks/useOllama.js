import { useState, useCallback } from "react";
import { predictCarPrice, checkOllamaStatus, generateDescription } from "../api/ollamaApi";

export const useOllama = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [result, setResult] = useState(null);
    const [ollamaStatus, setOllamaStatus] = useState(null);

    const predict = useCallback(async (carDetails) => {
        setLoading(true); setError(null); setResult(null);
        try {
            const prediction = await predictCarPrice(carDetails);
            setResult(prediction);
            return prediction;
        } catch (err) {
            const msg = err.response?.data?.message || err.message || "Prediction failed";
            setError(msg);
            throw err;
        } finally { setLoading(false); }
    }, []);

    const checkStatus = useCallback(async () => {
        try {
            const status = await checkOllamaStatus();
            setOllamaStatus(status);
            return status;
        } catch {
            const offline = { online: false, status: "offline" };
            setOllamaStatus(offline);
            return offline;
        }
    }, []);

    const generateDesc = useCallback(async (carDetails) => {
        setLoading(true); setError(null);
        try {
            const res = await generateDescription(carDetails);
            return res.description;
        } catch (err) {
            setError(err.response?.data?.message || err.message);
            throw err;
        } finally { setLoading(false); }
    }, []);

    const reset = useCallback(() => { setResult(null); setError(null); }, []);

    return { loading, error, result, ollamaStatus, predict, checkStatus, generateDesc, reset };
};

export default useOllama;
