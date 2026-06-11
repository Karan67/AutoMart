import { createContext, useContext, useState, useCallback } from "react";
import { getCars as fetchCars, getCarById as fetchCarById } from "../api/carApi";

const CarContext = createContext(null);

export const CarProvider = ({ children }) => {
    const [cars, setCars] = useState([]);
    const [selectedCar, setSelectedCar] = useState(null);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({});

    const loadCars = useCallback(async (params = {}) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetchCars(params);
            setCars(res.data);
            setPagination(res.pagination);
            setFilters(params);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadCarById = useCallback(async (id) => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetchCarById(id);
            setSelectedCar(res.data);
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const clearSelectedCar = useCallback(() => setSelectedCar(null), []);

    return (
        <CarContext.Provider
            value={{
                cars, selectedCar, pagination, loading, error, filters,
                loadCars, loadCarById, clearSelectedCar,
            }}
        >
            {children}
        </CarContext.Provider>
    );
};

export const useCarContext = () => {
    const ctx = useContext(CarContext);
    if (!ctx) throw new Error("useCarContext must be used within CarProvider");
    return ctx;
};

export default CarContext;
