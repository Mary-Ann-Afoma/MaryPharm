import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { inventoryService, medicationService } from "../api/services";
import type { Medication } from "../types";

export default function EditInventoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [medications, setMedications] = useState<Medication[]>([]);
  const [medicationId, setMedicationId] = useState(searchParams.get("medicationId") || "");
  const [newStock, setNewStock] = useState<number>(parseInt(searchParams.get("qty") || "0"));
  const [loading, setLoading] = useState(false);
  const [loadingMeds, setLoadingMeds] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    medicationService.getAll().then((meds) => {
      setMedications(meds);
      setLoadingMeds(false);
    }).catch(() => {
      setError("Failed to load medications");
      setLoadingMeds(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.pharmacyId) {
      setError("No pharmacy assigned to your account");
      return;
    }
    if (!medicationId) {
      setError("Please select a medication");
      return;
    }
    if (newStock < 0) {
      setError("Stock quantity cannot be negative");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      await inventoryService.update({
        pharmacyId: user.pharmacyId,
        medicationId,
        newStock,
      });
      setSuccess("Inventory updated successfully!");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update inventory");
    } finally {
      setLoading(false);
    }
  };

  if (!user?.pharmacyId) {
    return (
      <div className="page-container">
        <div className="content-container">
          <div className="glass-card p-12 text-center max-w-lg mx-auto">
            <div className="text-5xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold text-surface-100 mb-2">Cannot Update Inventory</h2>
            <p className="text-surface-400 mb-6">Your account is not linked to a pharmacy.</p>
            <Link to="/dashboard" className="btn-secondary inline-block">Back to Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-container">
        <div className="max-w-lg mx-auto">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-surface-400 hover:text-primary-400 text-sm mb-6 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Dashboard
          </Link>

          <div className="glass-card p-8 animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 border border-primary-500/30 flex items-center justify-center">
                <span className="text-2xl">📝</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-surface-100">Update Inventory</h1>
                <p className="text-surface-400 text-sm">Set stock quantity for a medication</p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 rounded-xl bg-primary-500/10 border border-primary-500/30 text-primary-400 text-sm animate-fade-in">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-2">
                  Medication
                </label>
                {loadingMeds ? (
                  <div className="input-field flex items-center">
                    <div className="w-4 h-4 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin mr-2" />
                    <span className="text-surface-400 text-sm">Loading medications...</span>
                  </div>
                ) : (
                  <select
                    value={medicationId}
                    onChange={(e) => setMedicationId(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">— Select a medication —</option>
                    {medications.map((med) => (
                      <option key={med.id} value={med.id}>{med.name}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-300 mb-2">
                  New Stock Quantity
                </label>
                <input
                  type="number"
                  min={0}
                  value={newStock}
                  onChange={(e) => setNewStock(parseInt(e.target.value) || 0)}
                  className="input-field"
                  required
                />
                <p className="text-surface-500 text-xs mt-2">Must be 0 or greater</p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Update Stock"
                  )}
                </button>
                <Link to="/dashboard" className="btn-secondary text-center">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
