import { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { searchService } from "../api/services";
import type { SearchResult } from "../types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    try {
      setLoading(true);
      setError("");
      const data = await searchService.search(query.trim());
      setResults(data);
      setSearched(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="page-container">
      <div className="content-container">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10 animate-fade-in">
            <h1 className="text-4xl sm:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-primary-400 via-primary-300 to-accent-400 bg-clip-text text-transparent">
                Find Your Medication
              </span>
            </h1>
            <p className="text-surface-400 text-lg">
              Search across all pharmacies to find medications in stock
            </p>
          </div>

          <div className="glass-card p-2 mb-8 flex items-center gap-2 animate-slide-up">
            <div className="pl-4 text-surface-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search medications (e.g., Ibuprofen, Amoxicillin)"
              className="flex-1 bg-transparent border-none outline-none text-surface-100 placeholder-surface-500 py-3 px-2 text-base"
            />
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="btn-primary !py-2.5 !px-6 !rounded-xl"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Search"
              )}
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in text-center">
              {error}
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-16">
              <div className="flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
                <p className="text-surface-400 text-sm">Searching pharmacies...</p>
              </div>
            </div>
          )}

          {!loading && searched && results.length === 0 && (
            <div className="glass-card p-12 text-center animate-fade-in">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-surface-200 mb-2">
                No results found
              </h3>
              <p className="text-surface-400">
                No medications found matching "{query}". Try a different search term.
              </p>
            </div>
          )}

          {!loading && results.length > 0 && (
            <div className="space-y-4 animate-fade-in">
              <p className="text-surface-400 text-sm mb-2">
                Found {results.length} medication{results.length !== 1 ? "s" : ""}
              </p>

              {results.map((result) => (
                <div key={result.medication.id} className="glass-card-hover p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center">
                      <span className="text-lg">💊</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-surface-100">
                        {result.medication.name}
                      </h3>
                      <p className="text-surface-400 text-sm">
                        Available at {result.pharmacies.length} pharmac
                        {result.pharmacies.length !== 1 ? "ies" : "y"}
                      </p>
                    </div>
                  </div>

                  {result.pharmacies.length === 0 ? (
                    <p className="text-surface-500 text-sm italic pl-13">
                      Currently out of stock at all pharmacies
                    </p>
                  ) : (
                    <div className="space-y-2 ml-13">
                      {result.pharmacies.map((ps) => (
                        <Link
                          key={ps.pharmacy.id}
                          to={`/pharmacy/${ps.pharmacy.id}`}
                          className="flex items-center justify-between p-3 rounded-xl bg-surface-800/40 hover:bg-surface-800/60 border border-surface-700/30 hover:border-surface-600/50 transition-all group"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-surface-400 group-hover:text-surface-300 transition-colors">🏥</span>
                            <div>
                              <p className="font-medium text-surface-200 group-hover:text-surface-100 text-sm transition-colors">
                                {ps.pharmacy.name}
                              </p>
                              <p className="text-surface-500 text-xs">
                                {ps.pharmacy.address}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {ps.stockQty > 20 ? (
                              <span className="badge-success">{ps.stockQty} units</span>
                            ) : ps.stockQty > 0 ? (
                              <span className="badge-warning">{ps.stockQty} units</span>
                            ) : (
                              <span className="badge-danger">Out of stock</span>
                            )}
                            <svg className="w-4 h-4 text-surface-500 group-hover:text-surface-300 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!searched && !loading && (
            <div className="text-center py-16 animate-fade-in">
              <div className="glass-card max-w-sm mx-auto p-8">
                <div className="text-5xl mb-4">🏥</div>
                <h3 className="text-lg font-semibold text-surface-200 mb-2">
                  Quick Search Tips
                </h3>
                <ul className="text-surface-400 text-sm space-y-2 text-left">
                  <li className="flex items-center gap-2">
                    <span className="text-primary-400">•</span>
                    Search by medication name (e.g., "Ibuprofen")
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary-400">•</span>
                    Partial names work too (e.g., "Amox")
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-primary-400">•</span>
                    Results show real-time stock levels
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
