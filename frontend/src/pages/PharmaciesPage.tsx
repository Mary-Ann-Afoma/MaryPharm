import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { pharmacyService } from "../api/services";
import type { Pharmacy } from "../types";

export default function PharmaciesPage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPharmacies();
  }, []);

  const loadPharmacies = async () => {
    try {
      setLoading(true);
      const data = await pharmacyService.getAll();
      setPharmacies(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load pharmacies");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-container">
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="section-title">
            <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
              Our Pharmacies
            </span>
          </h1>
          <p className="section-subtitle !mb-0">
            Find a MaryPharm location near you
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in text-center">
            {error}
          </div>
        )}

        {pharmacies.length === 0 ? (
          <div className="glass-card p-12 text-center max-w-lg mx-auto">
            <div className="text-5xl mb-4">🏥</div>
            <h2 className="text-xl font-bold text-surface-100 mb-2">
              No Pharmacies Found
            </h2>
            <p className="text-surface-400">
              No pharmacies have been registered yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {pharmacies.map((pharmacy) => (
              <Link
                key={pharmacy.id}
                to={`/pharmacy/${pharmacy.id}`}
                className="glass-card-hover p-6 group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center group-hover:shadow-glow transition-all duration-300">
                    <span className="text-2xl">🏥</span>
                  </div>
                  <h3 className="text-lg font-bold text-surface-100 group-hover:text-primary-300 transition-colors">
                    {pharmacy.name}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <svg className="w-4 h-4 text-surface-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-surface-400 text-sm">{pharmacy.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <svg className="w-4 h-4 text-surface-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="text-surface-400 text-sm">{pharmacy.phone}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-surface-700/30 flex items-center justify-between">
                  <span className="text-primary-400 text-sm font-medium group-hover:text-primary-300 transition-colors">
                    View Stock →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
