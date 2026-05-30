import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, TrendingUp, AlertTriangle, Clock, DollarSign } from 'lucide-react';

const PharmacyDashboard = () => {
  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [expiring, setExpiring] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const summaryRes = await axios.get('http://localhost:5000/api/inventory/summary', { headers: { Authorization: `Bearer ${token}` } });
      const lowStockRes = await axios.get('http://localhost:5000/api/inventory/low-stock', { headers: { Authorization: `Bearer ${token}` } });
      const expiringRes = await axios.get('http://localhost:5000/api/inventory/expiring', { headers: { Authorization: `Bearer ${token}` } });
      if (summaryRes.data.success) setSummary(summaryRes.data.data);
      if (lowStockRes.data.success) setLowStock(lowStockRes.data.data);
      if (expiringRes.data.success) setExpiring(expiringRes.data.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-56 rounded-lg"></div>
      <div className="skeleton h-4 w-72 rounded-lg"></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[1,2,3,4].map(i => <div key={i} className="skeleton h-32 rounded-lg"></div>)}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {[1,2].map(i => <div key={i} className="skeleton h-64 rounded-lg"></div>)}
      </div>
    </div>
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <div><h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Pharmacy Analytics</h1><p className="text-gray-500 text-sm sm:text-base">Inventory insights and performance metrics</p></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Total</p><p className="text-lg sm:text-xl font-bold">{summary?.totalMedicines || 0}</p></div><Package className="w-5 h-5 text-primary-blue flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Value</p><p className="text-sm sm:text-base font-bold truncate">{(summary?.inventoryValue || 0).toLocaleString()} RWF</p></div><DollarSign className="w-5 h-5 text-primary-green flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4 bg-orange-50"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Low Stock</p><p className="text-lg sm:text-xl font-bold text-orange-600">{summary?.lowStockCount || 0}</p></div><AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0" /></div></div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4 bg-yellow-50"><div className="flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-gray-500 text-xs truncate">Expiring</p><p className="text-lg sm:text-xl font-bold text-yellow-600">{summary?.expiringCount || 0}</p></div><Clock className="w-5 h-5 text-yellow-600 flex-shrink-0" /></div></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6"><h2 className="text-base sm:text-lg font-bold mb-4">Low Stock Items</h2>{lowStock.length === 0 ? <p className="text-gray-500 text-sm">No low stock items</p> : lowStock.map(item => (<div key={item.medicineId} className="flex justify-between items-center p-2 sm:p-3 border-b text-sm"><span className="font-medium">{item.medicineName}</span><span className="text-orange-600 font-bold text-xs whitespace-nowrap">{item.currentStock} left (min: {item.minimumStock})</span></div>))}</div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6"><h2 className="text-base sm:text-lg font-bold mb-4">Expiring Soon (90 days)</h2>{expiring.length === 0 ? <p className="text-gray-500 text-sm">No expiring items</p> : expiring.map(item => (<div key={item.medicineId} className="flex justify-between items-center p-2 sm:p-3 border-b text-sm"><span className="font-medium">{item.medicineName}</span><span className="text-yellow-600 text-xs whitespace-nowrap">{new Date(item.expiryDate).toLocaleDateString()}</span></div>))}</div>
      </div>
    </div>
  );
};

export default PharmacyDashboard;