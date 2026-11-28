import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { menuApi } from '../../api/menuApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { formatCurrency } from '../../utils/formatters';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Utensils,
} from 'lucide-react';

const AdminMenu = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');

  // Deletion modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Availability updating state
  const [togglingId, setTogglingId] = useState(null);

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const data = await menuApi.getMenu();
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load menu for admin', err);
      setFetchError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesAvailability =
        availabilityFilter === 'ALL'
          ? true
          : availabilityFilter === 'AVAILABLE'
          ? item.availabilityStatus === 'AVAILABLE'
          : item.availabilityStatus === 'UNAVAILABLE';

      return matchesSearch && matchesAvailability;
    });
  }, [menuItems, searchQuery, availabilityFilter]);

  const handleToggleAvailability = async (item) => {
    const itemId = item.itemId || item.id;
    const nextStatus =
      item.availabilityStatus === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    setTogglingId(itemId);
    try {
      await menuApi.updateAvailability(itemId, nextStatus);
      setMenuItems((prev) =>
        prev.map((i) =>
          (i.itemId || i.id) === itemId ? { ...i, availabilityStatus: nextStatus } : i
        )
      );
      success(`Updated availability of "${item.name}" to ${nextStatus}.`);
    } catch (err) {
      console.error('Failed to toggle availability', err);
      error('Failed to update item availability status.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.itemId || deleteTarget.id;
    setIsDeleting(true);
    try {
      await menuApi.deleteMenuItem(targetId);
      setMenuItems((prev) => prev.filter((i) => (i.itemId || i.id) !== targetId));
      success(`"${deleteTarget.name}" removed from menu inventory.`);
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete item', err);
      error(
        err.response?.data?.message ||
          'Failed to delete menu item. It may be referenced in historical orders.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Management"
        subtitle="Manage inventory items, pricing, catalog entries and stock availability"
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchMenu}
            isLoading={loading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/menu/add')}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Add Menu Item
          </Button>
        </div>
      </PageHeader>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="w-full sm:flex-1">
          <Input
            placeholder="Search menu items by name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="w-full sm:w-56">
          <Select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            options={[
              { value: 'ALL', label: 'All Availability' },
              { value: 'AVAILABLE', label: 'Available Only' },
              { value: 'UNAVAILABLE', label: 'Unavailable Only' },
            ]}
          />
        </div>
      </div>

      {fetchError && !loading && (
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchMenu}
        />
      )}

      {/* Menu Table */}
      {!fetchError && (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-500 uppercase border-b border-slate-200 tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Item</th>
                  <th className="px-6 py-3.5">Description</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5">Availability</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                      <LoadingSpinner message="Loading catalog items..." />
                    </td>
                  </tr>
                ) : filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-400 text-xs">
                      No menu items found.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const itemId = item.itemId || item.id;
                    const isAvailable = item.availabilityStatus === 'AVAILABLE';
                    return (
                      <tr key={itemId} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-400">#{itemId}</span>
                            <span>{item.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">
                          {item.description}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">
                          {formatCurrency(item.price)}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(item)}
                            disabled={togglingId === itemId}
                            className="inline-flex items-center gap-1.5 focus:outline-none"
                            title="Click to toggle availability"
                          >
                            {isAvailable ? (
                              <Badge variant="success" size="sm" dot>
                                Available
                              </Badge>
                            ) : (
                              <Badge variant="danger" size="sm" dot>
                                Unavailable
                              </Badge>
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleAvailability(item)}
                              disabled={togglingId === itemId}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Toggle Availability"
                            >
                              {isAvailable ? (
                                <ToggleRight className="w-5 h-5 text-emerald-600" />
                              ) : (
                                <ToggleLeft className="w-5 h-5 text-slate-400" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => navigate(`/admin/menu/${itemId}/edit`)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                              title="Edit item"
                            >
                              <Edit className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Menu Item"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action removes it from the catalog.`}
        confirmText="Delete Item"
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AdminMenu;
