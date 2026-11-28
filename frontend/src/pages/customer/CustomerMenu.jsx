import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { menuApi } from '../../api/menuApi';
import PageHeader from '../../components/layout/PageHeader';
import MenuGrid from '../../components/restaurant/MenuGrid';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ui/ErrorState';
import { Search, SlidersHorizontal, RefreshCw } from 'lucide-react';

const CustomerMenu = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL'); // ALL, AVAILABLE, UNAVAILABLE
  const [sortBy, setSortBy] = useState('name_asc'); // name_asc, price_asc, price_desc

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await menuApi.getMenu();
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch menu:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  // Filter & Sort
  const filteredItems = useMemo(() => {
    return menuItems
      .filter((item) => {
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
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price_desc') return Number(b.price) - Number(a.price);
        return a.name.localeCompare(b.name);
      });
  }, [menuItems, searchQuery, availabilityFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setAvailabilityFilter('ALL');
    setSortBy('name_asc');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Catalog"
        subtitle="Explore chef-curated dishes prepared fresh upon order placement."
      >
        <Button
          variant="outline"
          size="sm"
          onClick={fetchMenu}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          isLoading={loading}
        >
          Refresh
        </Button>
      </PageHeader>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="w-full md:flex-1">
          <Input
            placeholder="Search dishes, ingredients, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="w-1/2 md:w-44">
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

          <div className="w-1/2 md:w-44">
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { value: 'name_asc', label: 'Sort: Name (A-Z)' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && !loading && (
        <ErrorState
          isBackendUnavailable={true}
          onRetry={fetchMenu}
        />
      )}

      {/* Menu Grid */}
      {!error && (
        <MenuGrid
          items={filteredItems}
          isLoading={loading}
          onResetFilters={
            searchQuery || availabilityFilter !== 'ALL' ? handleResetFilters : undefined
          }
        />
      )}
    </div>
  );
};

export default CustomerMenu;
