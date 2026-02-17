import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { pharmacyService } from "../api/services";
import type { PharmacyDetail } from "../types";

export default function PharmacyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [pharmacy, setPharmacy] = useState<PharmacyDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    loadPharmacy();
  }, [id]);

  const loadPharmacy = async () => {
    try {
      setLoading(true);
      const data = await pharmacyService.getById(id!);
      setPharmacy(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load pharmacy");
    } finally {
      setLoading(false);
    }
  };

  const getStockBadge = (qty: number) => {
    if (qty === 0) return <span className="badge-danger">Out of Stock</span>;
    if (qty <= 20) return <span className="badge-warning">Low Stock</span>;
    return <span className="badge-success">In Stock</span>;
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !pharmacy) {
    return (
      <div className="page-container">
        <div className="content-container">
          <div className="glass-card p-12 text-center max-w-lg mx-auto">
            <div className="text-5xl mb-4">😞</div>
            <h2 className="text-xl font-bold text-surface-100 mb-2">
              Pharmacy Not Found
            </h2>
            <p className="text-surface-400 mb-6">{error || "The pharmacy you're looking for doesn't exist."}</p>
            <Link to="/search" className="btn-primary inline-block">
              Back to Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-container">
        <Link
          to="/search"
          className="inline-flex items-center gap-2 text-surface-400 hover:text-primary-400 text-sm mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Search
        </Link>

        <div className="glass-card p-8 mb-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center flex-shrink-0 shadow-glow">
              <span className="text-3xl">🏥</span>
            </div>
            <div className="flex-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-surface-50 mb-3">
                {pharmacy.name}
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 text-surface-300">
                  <svg className="w-5 h-5 text-surface-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-sm">{pharmacy.address}</span>
                </div>
                <div className="flex items-center gap-3 text-surface-300">
                  <svg className="w-5 h-5 text-surface-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="text-sm">{pharmacy.phone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-surface-100">
            Medication Stock
          </h2>
          <span className="text-surface-400 text-sm">
            {pharmacy.inventory.length} item{pharmacy.inventory.length !== 1 ? "s" : ""}
          </span>
        </div>

        {pharmacy.inventory.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="text-lg font-semibold text-surface-200 mb-2">No Inventory</h3>
            <p className="text-surface-400">This pharmacy hasn't added any medications yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {pharmacy.inventory.map((item) => (
              <div key={item.id} className="glass-card-hover p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent-500/20 to-accent-600/20 border border-accent-500/30 flex items-center justify-center">
                      <span className="text-sm">💊</span>
                    </div>
                    <h3 className="font-semibold text-surface-100 text-sm">
                      {item.medication?.name || "Unknown"}
                    </h3>
                  </div>
                  {getStockBadge(item.stockQty)}
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-surface-100 font-mono">
                      {item.stockQty}
                    </p>
                    <p className="text-surface-500 text-xs">units available</p>
                  </div>
                  <div className="text-right">
                    <p className="text-surface-500 text-xs">Updated</p>
                    <p className="text-surface-400 text-xs">
                      {new Date(item.lastUpdated).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
