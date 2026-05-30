import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Edit2, Trash2, Search, DollarSign, AlertTriangle, Clock, X, Check, AlertCircle, Database, RefreshCw, ShoppingCart } from 'lucide-react';

const Medicine = () => {
  const [medicines, setMedicines] = useState([]);
  const [filteredMedicines, setFilteredMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [alerts, setAlerts] = useState({ lowStock: 0, expiringSoon: 0 });
  const [stockForm, setStockForm] = useState({ quantity: '', unitPrice: '', batchNumber: '', expiryDate: '', supplier: '', notes: '' });

  const [formData, setFormData] = useState({
    medicineName: '', genericName: '', category: 'Other', dosageForm: 'Tablet', strength: '',
    currentStock: 0, minimumStock: 10, maximumStock: 500, unitPrice: '', sellingPrice: '',
    batchNumber: '', expiryDate: '', supplier: '', supplierPhone: '', storageLocation: '', requiresPrescription: true
  });

  const categories = [
    { value: 'Antibiotic', label: 'Antibiotic', color: 'bg-red-100 text-red-700' },
    { value: 'Painkiller', label: 'Painkiller', color: 'bg-orange-100 text-orange-700' },
    { value: 'Antimalarial', label: 'Antimalarial', color: 'bg-green-100 text-green-700' },
    { value: 'Vitamin', label: 'Vitamin', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'Chronic', label: 'Chronic', color: 'bg-purple-100 text-purple-700' },
    { value: 'Emergency', label: 'Emergency', color: 'bg-red-100 text-red-700' },
    { value: 'Other', label: 'Other', color: 'bg-gray-100 text-gray-700' }
  ];

  const dosageForms = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Drops', 'Inhaler'];

  useEffect(() => { fetchMedicines(); }, []);

  useEffect(() => {
    let filtered = medicines;
    if (searchTerm) {
      filtered = filtered.filter(m => 
        m.medicineName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.genericName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(m => m.category === categoryFilter);
    }
    setFilteredMedicines(filtered);
  }, [searchTerm, categoryFilter, medicines]);

  const fetchMedicines = async () => {
    setFetching(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/medicine', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setMedicines(response.data.data || []);
        setFilteredMedicines(response.data.data || []);
        if (response.data.alerts) setAlerts(response.data.alerts);
      }
    } catch (error) {
      console.error('Error fetching medicines:', error);
      setError(error.response?.data?.error || 'Network error');
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const token = localStorage.getItem('token');
      if (editingMedicine) {
        await axios.put(`http://localhost:5000/api/medicine/${editingMedicine.medicineId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Medicine updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/medicine', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Medicine added successfully!');
      }
      setTimeout(() => {
        fetchMedicines();
        setShowModal(false);
        setEditingMedicine(null);
        setFormData({
          medicineName: '', genericName: '', category: 'Other', dosageForm: 'Tablet', strength: '',
          currentStock: 0, minimumStock: 10, maximumStock: 500, unitPrice: '', sellingPrice: '',
          batchNumber: '', expiryDate: '', supplier: '', supplierPhone: '', storageLocation: '', requiresPrescription: true
        });
        setSuccess('');
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.error || 'Error saving medicine');
    } finally {
      setLoading(false);
    }
  };

  const handleStockPurchase = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/stock/purchase', {
        medicineId: selectedMedicine.medicineId, ...stockForm
      }, { headers: { Authorization: `Bearer ${token}` } });
      setSuccess(`Added ${stockForm.quantity} units to ${selectedMedicine.medicineName}`);
      setTimeout(() => {
        fetchMedicines();
        setShowStockModal(false);
        setSelectedMedicine(null);
        setStockForm({ quantity: '', unitPrice: '', batchNumber: '', expiryDate: '', supplier: '', notes: '' });
        setSuccess('');
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.error || 'Error updating stock');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/medicine/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Medicine deleted successfully!');
        fetchMedicines();
        setTimeout(() => setSuccess(''), 2000);
      } catch (error) {
        setError(error.response?.data?.error || 'Error deleting medicine');
      }
    }
  };

  const handleEdit = (medicine) => {
    setEditingMedicine(medicine);
    setFormData({
      medicineName: medicine.medicineName, genericName: medicine.genericName || '', category: medicine.category,
      dosageForm: medicine.dosageForm, strength: medicine.strength || '', currentStock: medicine.currentStock,
      minimumStock: medicine.minimumStock, maximumStock: medicine.maximumStock, unitPrice: medicine.unitPrice,
      sellingPrice: medicine.sellingPrice, batchNumber: medicine.batchNumber || '',
      expiryDate: medicine.expiryDate ? medicine.expiryDate.split('T')[0] : '', supplier: medicine.supplier || '',
      supplierPhone: medicine.supplierPhone || '', storageLocation: medicine.storageLocation || '',
      requiresPrescription: medicine.requiresPrescription
    });
    setShowModal(true);
  };

  const getStockStatus = (medicine) => {
    if (medicine.currentStock <= 0) return { text: 'Out of Stock', color: 'bg-red-100 text-red-700' };
    if (medicine.currentStock <= medicine.minimumStock) return { text: 'Low Stock', color: 'bg-orange-100 text-orange-700' };
    return { text: 'In Stock', color: 'bg-green-100 text-green-700' };
  };

  const totalValue = medicines.reduce((sum, m) => sum + ((m.currentStock || 0) * (m.sellingPrice || 0)), 0);
  const totalItems = medicines.length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Pharmacy Inventory</h1>
          <p className="text-gray-600 mt-0.5 sm:mt-1 text-sm sm:text-base">Manage medicines, track stock, and monitor expirations</p>
        </div>
        <button onClick={() => { setEditingMedicine(null); setFormData({ medicineName: '', genericName: '', category: 'Other', dosageForm: 'Tablet', strength: '', currentStock: 0, minimumStock: 10, maximumStock: 500, unitPrice: '', sellingPrice: '', batchNumber: '', expiryDate: '', supplier: '', supplierPhone: '', storageLocation: '', requiresPrescription: true }); setShowModal(true); }} className="btn-primary touch-target flex items-center gap-2 text-sm sm:text-base"><Plus className="w-4 h-4 sm:w-5 sm:h-5" /><span className="hidden sm:inline">Add New Medicine</span><span className="sm:hidden">Add</span></button>
      </div>

      {(alerts.lowStock > 0 || alerts.expiringSoon > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {alerts.lowStock > 0 && <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 sm:p-4 flex items-center gap-3"><AlertTriangle className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600 flex-shrink-0" /><div><p className="font-semibold text-orange-800 text-sm sm:text-base">Low Stock Alert</p><p className="text-xs sm:text-sm text-orange-700">{alerts.lowStock} medicines need restocking</p></div></div>}
          {alerts.expiringSoon > 0 && <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 sm:p-4 flex items-center gap-3"><Clock className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-600 flex-shrink-0" /><div><p className="font-semibold text-yellow-800 text-sm sm:text-base">Expiring Soon</p><p className="text-xs sm:text-sm text-yellow-700">{alerts.expiringSoon} medicines expire within 90 days</p></div></div>}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Total</p><p className="text-lg sm:text-xl font-bold">{totalItems}</p></div><Package className="w-5 h-5 text-primary-blue flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Value</p><p className="text-sm sm:text-base font-bold truncate">{totalValue.toLocaleString()} RWF</p></div><DollarSign className="w-5 h-5 text-primary-green flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4 bg-orange-50"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Low Stock</p><p className="text-lg sm:text-xl font-bold text-orange-600">{alerts.lowStock}</p></div><AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4 bg-yellow-50"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Expiring</p><p className="text-lg sm:text-xl font-bold text-yellow-600">{alerts.expiringSoon}</p></div><Clock className="w-5 h-5 text-yellow-600 flex-shrink-0" /></div></div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" /><input type="text" placeholder="Search medicines..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-primary-blue focus:ring-1 focus:ring-primary-blue text-sm" /></div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2.5 border border-gray-300 rounded-md text-sm"><option value="all">All Categories</option>{categories.map(cat => <option key={cat.value} value={cat.value}>{cat.label}</option>)}</select>
        <button onClick={fetchMedicines} className="touch-target px-4 py-2.5 bg-gray-100 rounded-md hover:bg-gray-200 flex items-center justify-center"><RefreshCw className={`w-4 h-4 ${fetching ? 'animate-spin' : ''}`} /></button>
      </div>

      {fetching ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-48 rounded-lg"></div>)}
        </div>
      ) : filteredMedicines.length === 0 ? (<div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center"><Database className="w-10 h-10 text-gray-300 mx-auto mb-3" /><h3 className="text-base font-semibold text-gray-600">No Medicines Found</h3><p className="text-gray-500 text-sm">Click "Add New Medicine" to start</p></div>) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredMedicines.map((medicine) => {
            const stockStatus = getStockStatus(medicine);
            const category = categories.find(c => c.value === medicine.category) || categories[6];
            return (
              <div key={medicine.medicineId} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-4">
                <div className="flex justify-between items-start mb-3"><div><h3 className="text-xl font-bold">{medicine.medicineName}</h3>{medicine.genericName && <p className="text-sm text-gray-500">{medicine.genericName}</p>}</div><span className={`px-2 py-1 rounded-full text-xs font-semibold ${category.color}`}>{category.label}</span></div>
                <div className="grid grid-cols-2 gap-3 mb-4"><div className="bg-gray-50 rounded-lg p-2 text-center"><p className="text-xs text-gray-500">Stock</p><p className="text-xl font-bold">{medicine.currentStock} units</p><span className={`text-xs px-2 py-0.5 rounded-full ${stockStatus.color}`}>{stockStatus.text}</span></div><div className="bg-gray-50 rounded-lg p-2 text-center"><p className="text-xs text-gray-500">Price</p><p className="text-xl font-bold text-green-600">{medicine.sellingPrice?.toLocaleString()} RWF</p></div></div>
                <div className="flex gap-2"><button onClick={() => { setSelectedMedicine(medicine); setShowStockModal(true); }} className="btn-success touch-target flex-1 text-xs">Restock</button><button onClick={() => handleEdit(medicine)} className="flex-1 touch-target border border-primary-blue text-primary-blue px-3 py-2 rounded-md hover:bg-blue-50 transition-colors text-xs">Edit</button><button onClick={() => handleDelete(medicine.medicineId, medicine.medicineName)} className="touch-target px-3 py-2 text-red-500 rounded-md hover:bg-red-50 transition-colors flex items-center justify-center"><Trash2 className="w-4 h-4" /></button></div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50"><div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-2xl sm:mx-4 max-h-[90vh] overflow-y-auto"><div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div><h2 className="text-lg sm:text-xl font-bold mb-4">{editingMedicine ? 'Edit Medicine' : 'Add Medicine'}</h2>{error && <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</div>}<form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4 max-h-[50vh] sm:max-h-[70vh] overflow-y-auto"><input type="text" placeholder="Medicine Name" value={formData.medicineName} onChange={(e) => setFormData({...formData, medicineName: e.target.value})} className="input" required /><input type="text" placeholder="Generic Name" value={formData.genericName} onChange={(e) => setFormData({...formData, genericName: e.target.value})} className="input" /><select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="input">{categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select><input type="number" placeholder="Selling Price (RWF)" value={formData.sellingPrice} onChange={(e) => setFormData({...formData, sellingPrice: e.target.value})} className="input" required /><div className="flex gap-3 pt-2"><button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">{loading ? 'Saving...' : 'Save'}</button><button type="button" onClick={() => setShowModal(false)} className="btn-secondary touch-target">Cancel</button></div></form></div></div>)}

      {showStockModal && selectedMedicine && (<div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50"><div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-md sm:mx-4"><div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div><h2 className="text-lg sm:text-xl font-bold mb-4">Restock: {selectedMedicine.medicineName}</h2><form onSubmit={handleStockPurchase} className="space-y-3 sm:space-y-4"><input type="number" placeholder="Quantity to add" value={stockForm.quantity} onChange={(e) => setStockForm({...stockForm, quantity: e.target.value})} className="input" required /><input type="number" placeholder="Unit Price" value={stockForm.unitPrice} onChange={(e) => setStockForm({...stockForm, unitPrice: e.target.value})} className="input" /><div className="flex gap-3 pt-2"><button type="submit" disabled={loading} className="btn-success flex-1 touch-target">{loading ? 'Adding...' : 'Add to Stock'}</button><button type="button" onClick={() => setShowStockModal(false)} className="btn-secondary touch-target">Cancel</button></div></form></div></div>)}
    </div>
  );
};

export default Medicine;