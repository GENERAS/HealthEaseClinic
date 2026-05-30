import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Stethoscope, UserPlus, Activity, Clock } from 'lucide-react';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ doctorId: '', specialty: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/doctors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/doctors', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDoctors();
      setShowModal(false);
      setFormData({ doctorId: '', specialty: '' });
    } catch (error) {
      console.error('Error creating doctor:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Doctors Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage medical professionals</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2 touch-target"
        >
          <UserPlus className="w-4 h-4" />
          Add Doctor
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {doctors.map((doctor) => (
          <div key={doctor.doctorId} className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="bg-primary-green px-4 py-3 text-white">
              <div className="flex items-center gap-3">
                <Stethoscope className="w-6 h-6" />
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm">{doctor.doctorId}</h3>
                  <p className="text-xs opacity-80">{doctor.specialty}</p>
                </div>
              </div>
            </div>
            <div className="p-3 sm:p-4 space-y-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Activity className="w-4 h-4 text-gray-400" />
                <span className="text-sm">Specialist</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-4 h-4 text-gray-400" />
                <span className="text-sm">Available Mon-Fri</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold mb-4">Add New Doctor</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Doctor ID (e.g., D005)"
                value={formData.doctorId}
                onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                className="input"
                required
              />
              <input
                type="text"
                placeholder="Specialty (e.g., Orthopedics)"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                className="input"
                required
              />
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">
                  {loading ? 'Adding...' : 'Add Doctor'}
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

export default Doctors;