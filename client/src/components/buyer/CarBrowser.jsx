import { useEffect, useState } from "react";
import { useCars } from "../../hooks/useCars";
import CarCard from "../common/CarCard";
import Spinner from "../common/Spinner";
import SearchFilters from "./SearchFilters";

export default function CarBrowser() {
    const { cars, pagination, loading, error, fetchCars } = useCars();
    const [filters, setFilters] = useState({});
    const [page, setPage] = useState(1);

    useEffect(() => {
        fetchCars({ ...filters, page });
    }, [filters, page, fetchCars]);

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPage(1);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-6">
                {/* Filters sidebar */}
                <aside className="lg:w-64 flex-shrink-0">
                    <SearchFilters onFilter={handleFilterChange} />
                </aside>

                {/* Results */}
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-5">
                        <h1 className="text-xl font-bold text-slate-800">
                            {pagination ? `${pagination.total} cars found` : "Browse Cars"}
                        </h1>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-5 text-sm">
                            ⚠ {error}
                        </div>
                    )}

                    {loading ? (
                        <Spinner size="lg" className="py-20" />
                    ) : cars.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <p className="text-4xl mb-4">🔍</p>
                            <p className="font-medium">No cars match your search</p>
                            <p className="text-sm mt-1">Try adjusting your filters</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                            {cars.map((car) => <CarCard key={car._id} car={car} />)}
                        </div>
                    )}

                    {/* Pagination */}
                    {pagination && pagination.totalPages > 1 && (
                        <div className="flex justify-center gap-2 mt-10">
                            <button
                                onClick={() => setPage((p) => p - 1)}
                                disabled={!pagination.hasPrevPage}
                                className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-all"
                            >
                                ← Prev
                            </button>
                            <span className="px-4 py-2 text-sm text-slate-600">
                                Page {page} of {pagination.totalPages}
                            </span>
                            <button
                                onClick={() => setPage((p) => p + 1)}
                                disabled={!pagination.hasNextPage}
                                className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 transition-all"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
