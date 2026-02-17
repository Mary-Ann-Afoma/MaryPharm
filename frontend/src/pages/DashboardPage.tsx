import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { inventoryService } from "../api/services";
import type { InventoryItem } from "../types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<number>(0);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user?.pharmacyId) return;
    loadData();
  }, [user?.pharmacyId]);

  const loadData = async () => {
    if (!user?.pharmacyId) return;
    try {
      setLoading(true);
      const inv = await inventoryService.getByPharmacy(user.pharmacyId);
      setInventory(inv);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (medicationId: string) => {
    if (!user?.pharmacyId) return;
    try {
      setUpdating(true);
      await inventoryService.update({
        pharmacyId: user.pharmacyId,
        medicationId,
        newStock: editQty,
      });
      setEditingId(null);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update inventory");
    } finally {
      setUpdating(false);
    }
  };

  const getStockBadge = (qty: number) => {
    if (qty === 0) return <span className="badge-danger">Out of Stock</span>;
    if (qty <= 20) return <span className="badge-warning">Low Stock</span>;
    return <span className="badge-success">In Stock</span>;
  };

  if (!user?.pharmacyId) {
    return (
      <div className="page-container">
        <div className="content-container">
          <div className="glass-card p-12 text-center max-w-lg mx-auto">
            <div className="text-5xl mb-4">🏥</div>
            <h2 className="text-xl font-bold text-surface-100 mb-2">
              No Pharmacy Assigned
            </h2>
            <p className="text-surface-400 mb-6">
              Your account is not linked to a pharmacy. Contact an admin to assign you to a pharmacy.
            </p>
            <Link to="/search" className="btn-secondary inline-block">
              Browse Medications
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="content-container">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="section-title flex items-center gap-3">
              <span className="text-3xl">📊</span>
              Inventory Dashboard
            </h1>
            <p className="section-subtitle !mb-0">
              Manage your pharmacy's medication stock
            </p>
          </div>
          <button
            onClick={loadData}
            className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
            {error}
            <button
              onClick={() => setError("")}
              className="ml-3 underline hover:text-red-300"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="glass-card p-6">
            <p className="text-surface-400 text-sm mb-1">Total Items</p>
            <p className="text-3xl font-bold text-surface-100">{inventory.length}</p>
          </div>
          <div className="glass-card p-6">
            <p className="text-surface-400 text-sm mb-1">In Stock</p>
            <p className="text-3xl font-bold text-primary-400">
              {inventory.filter((i) => i.stockQty > 0).length}
            </p>
          </div>
          <div className="glass-card p-6">
            <p className="text-surface-400 text-sm mb-1">Out of Stock</p>
            <p className="text-3xl font-bold text-red-400">
              {inventory.filter((i) => i.stockQty === 0).length}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-700/50">
                    <th className="text-left px-6 py-4 text-sm font-semibold text-surface-300">
                      Medication
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-surface-300">
                      Stock Qty
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-surface-300">
                      Status
                    </th>
                    <th className="text-left px-6 py-4 text-sm font-semibold text-surface-300">
                      Last Updated
                    </th>
                    <th className="text-right px-6 py-4 text-sm font-semibold text-surface-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-surface-400">
                        No inventory items yet. Add medications to get started.
                      </td>
                    </tr>
                  ) : (
                    inventory.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-surface-800/50 hover:bg-surface-800/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-medium text-surface-100">
                            {item.medication?.name || item.medicationId}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {editingId === item.id ? (
                            <input
                              type="number"
                              min={0}
                              value={editQty}
                              onChange={(e) =>
                                setEditQty(parseInt(e.target.value) || 0)
                              }
                              className="input-field !w-24 !py-1.5 text-sm"
                              autoFocus
                            />
                          ) : (
                            <span className="text-surface-200 font-mono">
                              {item.stockQty}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">{getStockBadge(item.stockQty)}</td>
                        <td className="px-6 py-4 text-surface-400 text-sm">
                          {new Date(item.lastUpdated).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {editingId === item.id ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleUpdate(item.medicationId)}
                                disabled={updating}
                                className="text-primary-400 hover:text-primary-300 text-sm font-medium disabled:opacity-50"
                              >
                                {updating ? "..." : "Save"}
                              </button>
                              <button
                                onClick={() => setEditingId(null)}
                                className="text-surface-400 hover:text-surface-300 text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingId(item.id);
                                setEditQty(item.stockQty);
                              }}
                              className="text-primary-400 hover:text-primary-300 text-sm font-medium"
                            >
                              Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
