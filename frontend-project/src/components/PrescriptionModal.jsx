import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { X, Plus, Trash2, AlertCircle } from 'lucide-react';

const PrescriptionModal = ({ appointment, onClose, onSuccess }) => {
  const [medicines, setMedicines] = useState([]);
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [stockError, setStockError] = useState(null);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/medicine', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setMedicines(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching medicines:', error);
    }
  };

  const addItem = () => {
    setItems([...items, { medicineId: '', quantity: 1, dosage: '', frequency: '', duration: 1 }]);
    setStockError(null);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
    setStockError(null);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
    setStockError(null);
  };

  const checkStock = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/prescriptions/check-stock',
        { items: items.filter(i => i.medicineId) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error) {
      console.error('Stock check error:', error);
      return { available: true };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (items.length === 0 || !items[0].medicineId) {
      alert('Please add at least one medicine');
      return;
    }

    setLoading(true);
    setStockError(null);

    try {
      const stockCheck = await checkStock();
      if (!stockCheck.available) {
        setStockError(stockCheck.issues);
        setLoading(false);
        return;
      }

      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/prescriptions', {
        appointmentId: appointment.appointmentId,
        patientName: appointment.patientName,
        doctorId: appointment.doctorId,
        items: items.filter(i => i.medicineId),
        notes: notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        try {
          await axios.put(`http://localhost:5000/api/appointments/${appointment.appointmentId}/prescription`,
            { hasPrescription: true },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (putErr) {
          console.warn('Prescription saved but hasPrescription flag update failed:', putErr);
        }
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error('Error saving prescription:', error);
      const errMsg = error.response?.data?.error || error.message || 'Server error. Check that backend is running and migrations are applied.';
      alert(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const getMedicineStock = (medicineId) => {
    const medicine = medicines.find(m => m.medicineId === parseInt(medicineId));
    return medicine ? medicine.currentStock : 0;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Prescribe Medicine</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gray-50 rounded-lg p-3 mb-4">
          <p className="text-sm text-gray-600">Patient: <span className="font-medium">{appointment.patientName}</span></p>
          <p className="text-sm text-gray-600">Doctor: <span className="font-medium">{appointment.doctorSpecialty}</span></p>
        </div>

        {stockError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-red-700 font-medium mb-1">Insufficient Stock:</p>
            {stockError.map((err, idx) => (
              <p key={idx} className="text-sm text-red-600">- {err.medicineName}: {err.available} available, {err.requested} requested</p>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="space-y-3 mb-4">
            {items.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                  <div className="col-span-2 sm:col-span-3">
                    <label className="text-xs text-gray-500 block mb-1">Medicine</label>
                    <select
                      value={item.medicineId}
                      onChange={(e) => updateItem(index, 'medicineId', e.target.value)}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                      required
                    >
                      <option value="">Select Medicine</option>
                      {medicines.map(m => (
                        <option key={m.medicineId} value={m.medicineId}>
                          {m.medicineName} - {m.sellingPrice?.toLocaleString()} RWF (Stock: {m.currentStock})
                        </option>
                      ))}
                    </select>
                    {item.medicineId && getMedicineStock(item.medicineId) < (item.quantity || 0) && (
                      <p className="text-xs text-red-500 mt-1">Only {getMedicineStock(item.medicineId)} in stock</p>
                    )}
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Quantity</label>
                    <input
                      type="number"
                      placeholder="Qty"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                      required
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Dosage</label>
                    <input
                      type="text"
                      placeholder="e.g., 2 tablets"
                      value={item.dosage}
                      onChange={(e) => updateItem(index, 'dosage', e.target.value)}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Frequency</label>
                    <input
                      type="text"
                      placeholder="e.g., 2x daily"
                      value={item.frequency}
                      onChange={(e) => updateItem(index, 'frequency', e.target.value)}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 block mb-1">Duration (days)</label>
                    <input
                      type="number"
                      placeholder="Days"
                      value={item.duration}
                      onChange={(e) => updateItem(index, 'duration', parseInt(e.target.value) || 1)}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                    />
                  </div>
                  <div className="flex items-end">
                    <button type="button" onClick={() => removeItem(index)} className="text-red-500 p-1.5 hover:bg-red-50 rounded-md">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <button type="button" onClick={addItem} className="w-full border border-dashed border-gray-300 rounded-lg py-2 text-gray-500 hover:bg-gray-50 text-sm">
              <Plus className="w-4 h-4 inline mr-1" /> Add Medicine
            </button>

            <div>
              <label className="text-sm text-gray-700 block mb-1">Instructions for patient</label>
              <textarea
                placeholder="Take with food. Finish all doses..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                rows="2"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">
              {loading ? 'Saving...' : 'Save Prescription'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary touch-target">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PrescriptionModal;
