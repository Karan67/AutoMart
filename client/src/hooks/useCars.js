import { useState, useCallback } from "react";
import { getCars, getCarById, createCar, updateCar, deleteCar, getMyListings } from "../api/carApi";

export const useCars = () => {
    const [cars, setCars] = useState([]);
    const [car, setCar] = useState(null);
    const [pagination, setPagination] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchCars = useCallback(async (params = {}) => {
        setLoading(true); setError(null);
        try {
            const res = await getCars(params);
            setCars(res.data);
            setPagination(res.pagination);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally { setLoading(false); }
    }, []);

    const fetchCarById = useCallback(async (id) => {
        setLoading(true); setError(null);
        try {
            const res = await getCarById(id);
            setCar(res.data);
            return res.data;
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally { setLoading(false); }
    }, []);

    const fetchMyListings = useCallback(async () => {
        setLoading(true); setError(null);
        try {
            const res = await getMyListings();
            setCars(res.data);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally { setLoading(false); }
    }, []);

    const addCar = useCallback(async (data) => {
        const res = await createCar(data);
        return res.data;
    }, []);

    const editCar = useCallback(async (id, data) => {
        const res = await updateCar(id, data);
        return res.data;
    }, []);

    const removeCar = useCallback(async (id) => {
        await deleteCar(id);
        setCars((prev) => prev.filter((c) => c._id !== id));
    }, []);

    return {
        cars, car, pagination, loading, error,
        fetchCars, fetchCarById, fetchMyListings, addCar, editCar, removeCar,
    };
};

export default useCars;
