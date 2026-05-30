import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { UserPlus, Users, Phone, User, Trash2, Edit } from 'lucide-react';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ patientId: '', names: '', phone: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/patients', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/patients', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPatients();
      setShowModal(false);
      setFormData({ patientId: '', names: '', phone: '' });
    } catch (error) {
      console.error('Error creating patient:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Patients Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage all registered patients</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2 touch-target"
        >
          <UserPlus className="w-4 h-4" />
          Add Patient
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {patients.map((patient) => (
          <div key={patient.patientId} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-primary-blue px-4 py-3 text-white">
              <div className="flex items-center gap-3">
                <User className="w-6 h-6" />
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm truncate">{patient.names}</h3>
                  <p className="text-xs opacity-80">ID: {patient.patientId}</p>
                </div>
              </div>
            </div>
            <div className="p-3 sm:p-4 space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{patient.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="text-sm">Registered: {new Date(patient.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold mb-4">Add New Patient</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Patient ID (e.g., P004)"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                className="input"
                required
              />
              <input
                type="text"
                placeholder="Full Names"
                value={formData.names}
                onChange={(e) => setFormData({ ...formData, names: e.target.value })}
                className="input"
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input"
                required
              />
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">
                  {loading ? 'Adding...' : 'Add Patient'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary touch-target">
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

export default Patients;