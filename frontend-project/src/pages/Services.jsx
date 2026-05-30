// frontend-project/src/pages/Services.jsx (FIXED VERSION)

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Package, Plus, Edit2, Trash2, Search, DollarSign, Clock, 
  X, Check, AlertCircle, Layers, TrendingUp, Database, RefreshCw,
  Stethoscope, FlaskConical, Pill, Activity, AlertTriangle, FileText
} from 'lucide-react';

const Services = () => {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    serviceName: '',
    description: '',
    price: '',
    estimatedTime: 30,
    category: 'Consultation'
  });

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    const filtered = services.filter(s => 
      s.serviceName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredServices(filtered);
  }, [searchTerm, services]);

  const fetchServices = async () => {
    setFetching(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      console.log('Fetching services with token:', token ? 'Present' : 'Missing');
      
      const response = await axios.get('http://localhost:5000/api/services', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('Services response:', response.data);
      
      if (response.data.success) {
        setServices(response.data.data || []);
        setFilteredServices(response.data.data || []);
      } else {
        setError(response.data.error || 'Failed to load services');
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      if (error.response) {
        setError(`Server error: ${error.response.status} - ${error.response.data?.error || error.message}`);
      } else if (error.request) {
        setError('Cannot connect to backend. Make sure backend is running on port 5000');
      } else {
        setError(`Error: ${error.message}`);
      }
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Validation
    if (!formData.serviceName.trim()) {
      setError('Service name is required');
      setLoading(false);
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError('Valid price is required');
      setLoading(false);
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You are not logged in. Please login again.');
        setLoading(false);
        return;
      }
      
      const payload = {
        serviceName: formData.serviceName.trim(),
        description: formData.description || null,
        price: parseFloat(formData.price),
        estimatedTime: parseInt(formData.estimatedTime) || 30,
        category: formData.category
      };
      
      console.log('Sending payload:', payload);
      
      let response;
      if (editingService) {
        response = await axios.put(`http://localhost:5000/api/services/${editingService.serviceId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        response = await axios.post('http://localhost:5000/api/services', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      console.log('Response:', response.data);
      
      if (response.data.success) {
        setSuccess(response.data.message);
        await fetchServices(); // Refresh list
        setShowModal(false);
        setEditingService(null);
        setFormData({ serviceName: '', description: '', price: '', estimatedTime: 30, category: 'Consultation' });
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.error || 'Failed to save service');
      }
    } catch (error) {
      console.error('Error saving service:', error);
      if (error.response) {
        setError(`Server error: ${error.response.status} - ${error.response.data?.error || error.message}`);
      } else if (error.request) {
        setError('Cannot connect to backend. Make sure backend is running');
      } else {
        setError(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, serviceName) => {
    if (confirm(`Are you sure you want to delete "${serviceName}"?`)) {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.delete(`http://localhost:5000/api/services/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          setSuccess('Service deleted successfully!');
          await fetchServices();
          setTimeout(() => setSuccess(''), 2000);
        } else {
          setError(response.data.error);
        }
      } catch (error) {
        console.error('Error deleting service:', error);
        setError(error.response?.data?.error || 'Error deleting service');
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      serviceName: service.serviceName,
      description: service.description || '',
      price: service.price,
      estimatedTime: service.estimatedTime,
      category: service.category
    });
    setShowModal(true);
    setError('');
  };

  const categories = [
    { value: 'Consultation', label: 'Consultation', color: 'bg-blue-100 text-blue-700', icon: Stethoscope },
    { value: 'Lab', label: 'Laboratory', color: 'bg-purple-100 text-purple-700', icon: FlaskConical },
    { value: 'Pharmacy', label: 'Pharmacy', color: 'bg-green-100 text-green-700', icon: Pill },
    { value: 'Procedure', label: 'Procedure', color: 'bg-orange-100 text-orange-700', icon: Activity },
    { value: 'Emergency', label: 'Emergency', color: 'bg-red-100 text-red-700', icon: AlertTriangle },
    { value: 'Other', label: 'Other', color: 'bg-gray-100 text-gray-700', icon: FileText }
  ];

  const getCategoryStyle = (category) => {
    return categories.find(c => c.value === category) || categories[5];
  };

  const totalServices = services.length;
  const totalRevenue = services.reduce((sum, s) => sum + (s.price || 0), 0);
  const avgPrice = totalServices > 0 ? totalRevenue / totalServices : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Services & Pricing
          </h1>
          <p className="text-gray-600 mt-0.5 sm:mt-1 text-sm sm:text-base">Manage clinic services, procedures, and pricing catalog</p>
        </div>
        <div className="flex gap-2">
            <button
              onClick={fetchServices}
              className="touch-target p-2 text-gray-500 hover:text-primary-blue rounded-md transition-colors flex items-center justify-center"
              title="Refresh"
            >
              <RefreshCw className={`w-5 h-5 ${fetching ? 'animate-spin' : ''}`} />
            </button>
          <button
            onClick={() => {
              setEditingService(null);
              setFormData({ serviceName: '', description: '', price: '', estimatedTime: 30, category: 'Consultation' });
              setShowModal(true);
              setError('');
            }}
            className="btn-primary touch-target flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span className="hidden sm:inline">Add New Service</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <Check className="w-5 h-5" />
          {success}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-gray-500 text-xs truncate">Total Services</p>
              <p className="text-lg sm:text-xl font-bold text-gray-800">{totalServices}</p>
            </div>
            <div className="bg-blue-100 p-2 rounded-md flex-shrink-0">
              <Package className="w-4 h-4 text-primary-blue" />
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-gray-500 text-xs truncate">Avg Price</p>
              <p className="text-lg sm:text-xl font-bold text-gray-800 truncate">{avgPrice.toLocaleString()} RWF</p>
            </div>
            <div className="bg-green-100 p-2 rounded-md flex-shrink-0">
              <TrendingUp className="w-4 h-4 text-primary-green" />
            </div>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-gray-500 text-xs truncate">Categories</p>
              <p className="text-lg sm:text-xl font-bold text-gray-800">{categories.length}</p>
            </div>
            <div className="bg-purple-100 p-2 rounded-md flex-shrink-0">
              <Layers className="w-4 h-4 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
        <input
          type="text"
          placeholder="Search services by name or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:outline-none focus:border-primary-blue focus:ring-1 focus:ring-primary-blue text-sm"
        />
      </div>

      {/* Services Grid */}
      {fetching ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton h-52 rounded-lg"></div>)}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-8 text-center">
          <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Services Found</h3>
          <p className="text-gray-500 mb-4">
            {searchTerm ? `No services matching "${searchTerm}"` : 'Click "Add New Service" to create your first service'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => {
                setEditingService(null);
                setFormData({ serviceName: '', description: '', price: '', estimatedTime: 30, category: 'Consultation' });
                setShowModal(true);
              }}
              className="btn-primary touch-target inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Your First Service
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredServices.map((service) => {
            const categoryStyle = getCategoryStyle(service.category);
            const CatIcon = categoryStyle.icon;
            return (
              <div key={service.serviceId} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <CatIcon className="w-5 h-5 text-gray-600" />
                      <h3 className="text-xl font-bold text-gray-800">{service.serviceName}</h3>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${categoryStyle.color}`}>
                      {categoryStyle.label}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 text-sm mb-4 min-h-[40px]">
                    {service.description || 'No description available'}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1 text-green-600">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-bold text-lg">{service.price.toLocaleString()} RWF</span>
                    </div>
                    <div className="flex items-center gap-1 text-gray-500">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">{service.estimatedTime} min</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(service)}
                  className="flex-1 touch-target flex items-center justify-center gap-2 px-3 py-2 border border-primary-blue text-primary-blue rounded-md hover:bg-blue-50 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(service.serviceId, service.serviceName)}
                  className="flex-1 touch-target flex items-center justify-center gap-2 px-3 py-2 border border-red-500 text-red-500 rounded-md hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-lg sm:mx-4 max-h-[90vh] overflow-y-auto">
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl sm:text-2xl font-bold">{editingService ? 'Edit Service' : 'Add New Service'}</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                <input
                  type="text"
                  placeholder="e.g., General Consultation"
                  value={formData.serviceName}
                  onChange={(e) => setFormData({ ...formData, serviceName: e.target.value })}
                  className="input"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  placeholder="Describe the service..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input"
                  rows="3"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (RWF) *</label>
                <input
                  type="number"
                  placeholder="e.g., 5000"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="input"
                  required
                  min="0"
                  step="100"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Time (minutes)</label>
                <input
                  type="number"
                  placeholder="e.g., 30"
                  value={formData.estimatedTime}
                  onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
                  className="input"
                  min="5"
                  step="5"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input"
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex gap-3 pt-2">
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="btn-primary touch-target flex-1 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-5 h-5" />
                      {editingService ? 'Update' : 'Add'}
                    </>
                  )}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  className="btn-secondary touch-target"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Services;