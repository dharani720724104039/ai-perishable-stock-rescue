import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Filter,
  SlidersHorizontal,
  Edit2,
  Trash2,
  ShoppingCart,
  Eye,
  ArrowUpDown,
  Sparkles,
  CheckCircle2,
  Tag,
  Store,
  Layers,
  X,
  AlertTriangle
} from 'lucide-react';
import { useInventory } from '../context/InventoryContext';
import { Product, Category, StorageType, RiskLevel } from '../types/inventory';
import { RiskBadge } from '../components/common/RiskBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';

const CATEGORIES: Category[] = [
  'Dairy',
  'Fruits',
  'Vegetables',
  'Meat & Poultry',
  'Bakery',
  'Beverages',
  'Prepared Foods',
  'Seafood',
];

const STORAGE_TYPES: StorageType[] = [
  'Refrigerated',
  'Frozen',
  'Ambient / Room Temp',
  'Cool & Dry',
];

export const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, addProduct, updateProduct, deleteProduct, recordSale, allRiskAnalyses, executeRescueAction } = useInventory();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedRisk, setSelectedRisk] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'expiry' | 'name' | 'quantity' | 'riskScore'>('expiry');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modals state
  const isAddOpen = searchParams.get('action') === 'add';
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saleModalProduct, setSaleModalProduct] = useState<Product | null>(null);
  const [saleUnits, setSaleUnits] = useState<number>(1);
  const [saleDiscount, setSaleDiscount] = useState<number>(0);

  // New product form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Dairy' as Category,
    quantity: 20,
    unit: 'units',
    unitPrice: 4.99,
    costPrice: 2.50,
    purchaseDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    supplier: 'Local Farm Wholesale',
    storageType: 'Refrigerated' as StorageType,
    avgDailySales: 5,
    location: 'Aisle 2 - Chiller B',
    notes: '',
  });

  const openAddModal = () => setSearchParams({ action: 'add' });
  const closeAddModal = () => {
    const p = new URLSearchParams(searchParams);
    p.delete('action');
    setSearchParams(p);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    addProduct({
      name: formData.name.trim(),
      category: formData.category,
      quantity: Number(formData.quantity),
      unit: formData.unit || 'units',
      unitPrice: Number(formData.unitPrice),
      costPrice: Number(formData.costPrice),
      purchaseDate: formData.purchaseDate,
      expiryDate: formData.expiryDate,
      supplier: formData.supplier || 'Standard Supplier',
      storageType: formData.storageType,
      avgDailySales: Number(formData.avgDailySales),
      location: formData.location || 'Main Floor',
      notes: formData.notes,
    });

    closeAddModal();
    setFormData({
      name: '',
      category: 'Dairy',
      quantity: 20,
      unit: 'units',
      unitPrice: 4.99,
      costPrice: 2.50,
      purchaseDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
      supplier: 'Local Farm Wholesale',
      storageType: 'Refrigerated',
      avgDailySales: 5,
      location: 'Aisle 2 - Chiller B',
      notes: '',
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    updateProduct(editingProduct.id, {
      name: editingProduct.name,
      category: editingProduct.category,
      quantity: Number(editingProduct.quantity),
      unitPrice: Number(editingProduct.unitPrice),
      costPrice: Number(editingProduct.costPrice),
      expiryDate: editingProduct.expiryDate,
      supplier: editingProduct.supplier,
      storageType: editingProduct.storageType,
      avgDailySales: Number(editingProduct.avgDailySales),
      location: editingProduct.location,
      notes: editingProduct.notes,
    });
    setEditingProduct(null);
  };

  const handleRecordSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleModalProduct) return;
    recordSale(saleModalProduct.id, Number(saleUnits), Number(saleDiscount));
    setSaleModalProduct(null);
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;

      const risk = allRiskAnalyses.find(r => r.productId === p.id);
      const matchesRisk = selectedRisk === 'ALL' || (risk && risk.riskLevel === selectedRisk);

      return matchesSearch && matchesCat && matchesRisk;
    }).sort((a, b) => {
      const riskA = allRiskAnalyses.find(r => r.productId === a.id);
      const riskB = allRiskAnalyses.find(r => r.productId === b.id);

      let comp = 0;
      if (sortBy === 'expiry') {
        comp = new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      } else if (sortBy === 'name') {
        comp = a.name.localeCompare(b.name);
      } else if (sortBy === 'quantity') {
        comp = a.quantity - b.quantity;
      } else if (sortBy === 'riskScore') {
        comp = (riskB?.riskScore || 0) - (riskA?.riskScore || 0);
      }
      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [products, searchQuery, selectedCategory, selectedRisk, sortBy, sortOrder, allRiskAnalyses]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Perishable Stock Inventory</h2>
          <p className="text-sm text-slate-500">Real-time shelf inventory with ML demand velocity tracking and markdown controls.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            onClick={openAddModal}
            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs h-10 px-4 gap-2 font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add New Perishable Item
          </Button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <Card className="rounded-2xl border-slate-200/80 shadow-xs">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <Input
                placeholder="Search by product name, supplier, or shelf location..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 text-xs rounded-xl border-slate-200 h-10 bg-slate-50/50 focus:bg-white"
              />
            </div>

            {/* Category Select */}
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-3 h-10 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Categories ({products.length})</option>
              {CATEGORIES.map(c => (
                <option key={c} value={c}>
                  {c} ({products.filter(p => p.category === c).length})
                </option>
              ))}
            </select>

            {/* Risk Select */}
            <select
              value={selectedRisk}
              onChange={e => setSelectedRisk(e.target.value)}
              className="text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-3 h-10 text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">🔴 Critical Risk Only</option>
              <option value="HIGH">🟡 High Risk Only</option>
              <option value="MEDIUM">🟡 Medium Risk Only</option>
              <option value="LOW">🟢 Low Risk / Healthy</option>
            </select>

            {/* Sort Field */}
            <div className="flex items-center gap-1.5">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-3 h-10 text-slate-700 focus:outline-hidden"
              >
                <option value="expiry">Sort by Expiry Date</option>
                <option value="riskScore">Sort by Risk Severity</option>
                <option value="quantity">Sort by Quantity</option>
                <option value="name">Sort by Name</option>
              </select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="h-10 px-3 rounded-xl border-slate-200 text-xs"
                title="Toggle Sort Order"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Product Name</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3">Stock Level</th>
                <th className="py-3.5 px-3">Unit Price</th>
                <th className="py-3.5 px-3">Expiry Date</th>
                <th className="py-3.5 px-3">ML Daily Demand</th>
                <th className="py-3.5 px-3">Risk Assessment</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p className="text-sm font-medium">No perishable items match your filter criteria.</p>
                    <Button
                      variant="link"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('ALL');
                        setSelectedRisk('ALL');
                      }}
                      className="text-xs text-emerald-600 mt-1"
                    >
                      Clear filters
                    </Button>
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const risk = allRiskAnalyses.find(r => r.productId === p.id);
                  const isExpiringSoon = risk && risk.daysRemaining <= 2;
                  const isExpired = risk && risk.daysRemaining <= 0;

                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-slate-50/60 transition ${
                        isExpired ? 'bg-red-50/20' : isExpiringSoon ? 'bg-amber-50/10' : ''
                      }`}
                    >
                      {/* Product Name */}
                      <td className="py-3 px-4">
                        <div
                          className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer flex items-center gap-2"
                          onClick={() => navigate(`/product/${p.id}`)}
                        >
                          <span>{p.name}</span>
                          {p.activeDiscount && p.activeDiscount > 0 ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                              -{p.activeDiscount}%
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <span>{p.location}</span>
                          <span>•</span>
                          <span>{p.supplier}</span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3">
                        <span className="font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                          {p.category}
                        </span>
                      </td>

                      {/* Stock Level */}
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">
                          {p.quantity} <span className="font-normal text-slate-500 text-[11px]">{p.unit}</span>
                        </div>
                        {risk && risk.expectedLeftover > 0 && (
                          <div className="text-[10px] text-red-500 font-medium">
                            ~{risk.expectedLeftover} at risk
                          </div>
                        )}
                      </td>

                      {/* Unit Price */}
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        ${p.unitPrice.toFixed(2)}
                        <span className="text-[10px] text-slate-400 block font-normal">Cost: ${p.costPrice.toFixed(2)}</span>
                      </td>

                      {/* Expiry Date */}
                      <td className="py-3 px-3">
                        <span className={`font-mono font-medium ${isExpired ? 'text-red-700 font-bold' : isExpiringSoon ? 'text-amber-700 font-bold' : 'text-slate-700'}`}>
                          {p.expiryDate}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {risk ? (risk.daysRemaining <= 0 ? 'Expired' : `${risk.daysRemaining} days left`) : '-'}
                        </div>
                      </td>

                      {/* ML Demand Velocity */}
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-800">~{p.avgDailySales}/day</span>
                        <span className="text-[10px] text-slate-400 block">OLS regression</span>
                      </td>

                      {/* Risk Assessment */}
                      <td className="py-3 px-3">
                        {risk && (
                          <RiskBadge level={risk.riskLevel} score={risk.riskScore} showScore size="sm" />
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Log Sale */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSaleModalProduct(p);
                              setSaleUnits(1);
                              setSaleDiscount(p.activeDiscount || 0);
                            }}
                            className="h-7 w-7 p-0 rounded-lg text-slate-500 hover:text-emerald-700"
                            title="Log Sale"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                          </Button>

                          {/* View details */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => navigate(`/product/${p.id}`)}
                            className="h-7 w-7 p-0 rounded-lg text-slate-500 hover:text-blue-700"
                            title="View Detail & ML Charts"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>

                          {/* Edit item */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingProduct(p)}
                            className="h-7 w-7 p-0 rounded-lg text-slate-500 hover:text-amber-700"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>

                          {/* Delete item */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              if (confirm(`Remove "${p.name}" from inventory?`)) {
                                deleteProduct(p.id);
                              }
                            }}
                            className="h-7 w-7 p-0 rounded-lg text-slate-400 hover:text-red-600"
                            title="Delete SKU"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD NEW PRODUCT */}
      <Dialog open={isAddOpen} onOpenChange={open => !open && closeAddModal()}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-600" />
              Add New Perishable Product
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 mt-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Product Name *</label>
                <Input
                  required
                  placeholder="e.g. Organic Whole Milk 1 Gal"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Category *</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 h-9 text-slate-700"
                >
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Storage Environment *</label>
                <select
                  value={formData.storageType}
                  onChange={e => setFormData({ ...formData, storageType: e.target.value as StorageType })}
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 h-9 text-slate-700"
                >
                  {STORAGE_TYPES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Quantity in Stock *</label>
                <Input
                  type="number"
                  min="1"
                  required
                  value={formData.quantity}
                  onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Measurement Unit</label>
                <Input
                  placeholder="units, lbs, bottles, packs"
                  value={formData.unit}
                  onChange={e => setFormData({ ...formData, unit: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Retail Unit Price ($) *</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0.1"
                  required
                  value={formData.unitPrice}
                  onChange={e => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Cost Price to Store ($) *</label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.costPrice}
                  onChange={e => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Purchase / Arrival Date *</label>
                <Input
                  type="date"
                  required
                  value={formData.purchaseDate}
                  onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Expiration Date *</label>
                <Input
                  type="date"
                  required
                  value={formData.expiryDate}
                  onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Est. Average Daily Sales *</label>
                <Input
                  type="number"
                  min="1"
                  required
                  value={formData.avgDailySales}
                  onChange={e => setFormData({ ...formData, avgDailySales: parseInt(e.target.value) || 1 })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Shelf / Aisle Location</label>
                <Input
                  placeholder="e.g. Chiller Island 3, Rack A"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-slate-700">Supplier Name</label>
                <Input
                  placeholder="e.g. Meadow Gold Farms Co."
                  value={formData.supplier}
                  onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                  className="text-xs rounded-xl"
                />
              </div>
            </div>

            <DialogFooter className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeAddModal} className="text-xs rounded-xl">
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl">
                Save & Run Risk Scoring
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MODAL 2: EDIT PRODUCT */}
      {editingProduct && (
        <Dialog open={!!editingProduct} onOpenChange={open => !open && setEditingProduct(null)}>
          <DialogContent className="sm:max-w-lg rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Edit SKU: {editingProduct.name}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Product Name</label>
                  <Input
                    value={editingProduct.name}
                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Quantity in Stock</label>
                  <Input
                    type="number"
                    value={editingProduct.quantity}
                    onChange={e => setEditingProduct({ ...editingProduct, quantity: parseInt(e.target.value) || 0 })}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Retail Unit Price ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    value={editingProduct.unitPrice}
                    onChange={e => setEditingProduct({ ...editingProduct, unitPrice: parseFloat(e.target.value) || 0 })}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Expiry Date</label>
                  <Input
                    type="date"
                    value={editingProduct.expiryDate}
                    onChange={e => setEditingProduct({ ...editingProduct, expiryDate: e.target.value })}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Avg Daily Sales Rate</label>
                  <Input
                    type="number"
                    value={editingProduct.avgDailySales}
                    onChange={e => setEditingProduct({ ...editingProduct, avgDailySales: parseInt(e.target.value) || 1 })}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Store Shelf Location</label>
                  <Input
                    value={editingProduct.location}
                    onChange={e => setEditingProduct({ ...editingProduct, location: e.target.value })}
                    className="text-xs rounded-xl"
                  />
                </div>
              </div>

              <DialogFooter className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setEditingProduct(null)} className="text-xs rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl">
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* MODAL 3: LOG SALE */}
      {saleModalProduct && (
        <Dialog open={!!saleModalProduct} onOpenChange={open => !open && setSaleModalProduct(null)}>
          <DialogContent className="sm:max-w-md rounded-2xl p-6">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-600" />
                Log Point-of-Sale Record
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleRecordSaleSubmit} className="space-y-4 mt-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <h4 className="font-bold text-sm text-slate-900">{saleModalProduct.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Available: <strong className="text-slate-800">{saleModalProduct.quantity} {saleModalProduct.unit}</strong> • Regular price: ${saleModalProduct.unitPrice.toFixed(2)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Units Sold *</label>
                  <Input
                    type="number"
                    min="1"
                    max={saleModalProduct.quantity}
                    value={saleUnits}
                    onChange={e => setSaleUnits(parseInt(e.target.value) || 1)}
                    className="text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Discount Applied (%)</label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={saleDiscount}
                    onChange={e => setSaleDiscount(parseInt(e.target.value) || 0)}
                    className="text-xs rounded-xl"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="flex justify-between">
                  <span>Gross Total:</span>
                  <span className="font-mono">${(saleUnits * saleModalProduct.unitPrice).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Final Bill (after {saleDiscount}% off):</span>
                  <span className="font-mono font-bold text-emerald-800">
                    ${(saleUnits * saleModalProduct.unitPrice * (1 - saleDiscount / 100)).toFixed(2)}
                  </span>
                </div>
              </div>

              <DialogFooter className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSaleModalProduct(null)} className="text-xs rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs rounded-xl">
                  Confirm & Deduct Stock
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};