import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuApi } from '../../api/menuApi';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/layout/PageHeader';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import { Check, AlertCircle } from 'lucide-react';

const EditMenuItem = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      try {
        const item = await menuApi.getMenuItem(id);
        setName(item.name || '');
        setDescription(item.description || '');
        setPrice(String(item.price || ''));
        setAvailabilityStatus(item.availabilityStatus || 'AVAILABLE');
      } catch (err) {
        console.error('Failed to load item for edit', err);
        setLoadError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim()) {
      setFormError('Item name is required.');
      return;
    }
    if (!description.trim()) {
      setFormError('Description is required.');
      return;
    }
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setFormError('Price must be greater than 0.');
      return;
    }

    setSaving(true);
    try {
      await menuApi.updateMenuItem(id, {
        name: name.trim(),
        description: description.trim(),
        price: numPrice,
        availabilityStatus,
      });

      success(`Successfully updated "${name}".`);
      navigate('/admin/menu');
    } catch (err) {
      console.error('Failed to update menu item', err);
      const msg =
        err.response?.data?.message || 'Failed to update menu item.';
      setFormError(msg);
      error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullPage message="Loading menu item details..." />;
  }

  if (loadError) {
    return (
      <div className="py-6">
        <ErrorState
          title="Could not find menu item"
          message="The requested menu item does not exist."
          onRetry={() => navigate('/admin/menu')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <PageHeader
        title={`Edit Item #${id}`}
        subtitle="Update item descriptions, active price, and stock status"
        backUrl="/admin/menu"
      />

      <Card className="p-6">
        {formError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-2.5 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Dish / Item Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="block w-full rounded-lg text-sm bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 p-2.5 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Price (USD)"
              type="number"
              step="0.01"
              min="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />

            <Select
              label="Availability Status"
              value={availabilityStatus}
              onChange={(e) => setAvailabilityStatus(e.target.value)}
              options={[
                { value: 'AVAILABLE', label: 'AVAILABLE (In Stock)' },
                { value: 'UNAVAILABLE', label: 'UNAVAILABLE (Out of Stock)' },
              ]}
              required
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              variant="outline"
              size="md"
              type="button"
              onClick={() => navigate('/admin/menu')}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              isLoading={saving}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Update Menu Item
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default EditMenuItem;
