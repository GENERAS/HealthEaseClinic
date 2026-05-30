import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, CheckCircle, AlertCircle, Search, RefreshCw, Eye } from 'lucide-react';

const Prescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [dispensing, setDispensing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => { fetchPrescriptions(); }, []);

  useEffect(() => {
    const filtered = prescriptions.filter(p => 
      p.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.prescriptionNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredPrescriptions(filtered);
  }, [searchTerm, prescriptions]);

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/prescriptions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setPrescriptions(response.data.data);
        setFilteredPrescriptions(response.data.data);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (appointmentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/prescriptions/appointment/${appointmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success && response.data.data.length > 0) {
        setSelectedPrescription(response.data.data[0]);
        setShowDetailsModal(true);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const dispensePrescription = async (prescriptionId) => {
    if (window.confirm('Dispense this prescription? This will reduce stock.')) {
      setDispensing(true);
      try {
        const token = localStorage.getItem('token');
        await axios.post(`http://localhost:5000/api/prescriptions/${prescriptionId}/dispense`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSuccess('Prescription dispensed!');
        fetchPrescriptions();
        setShowDetailsModal(false);
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError(error.response?.data?.error || 'Error dispensing');
        setTimeout(() => setError(''), 3000);
      } finally {
        setDispensing(false);
      }
    }
  };

  const getStatusBadge = (status) => {
    const colors = { PENDING: 'bg-yellow-100 text-yellow-700', DISPENSED: 'bg-green-100 text-green-700' };
    return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${colors[status] || 'bg-gray-100'}`}>{status || 'PENDING'}</span>;
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div><h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Prescriptions</h1><p className="text-gray-500 text-sm sm:text-base">View and dispense prescriptions</p></div>
        <button onClick={fetchPrescriptions} className="btn-primary touch-target flex items-center gap-2 text-sm"><RefreshCw className="w-4 h-4" /><span className="hidden sm:inline">Refresh</span></button>
      </div>
      {success && <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">{success}</div>}
      {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">{error}</div>}
      <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" /><input type="text" placeholder="Search by patient..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-primary-blue focus:ring-1 focus:ring-primary-blue text-sm" /></div>
      
      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <div key={i} className="skeleton h-16 rounded-lg"></div>)}
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {filteredPrescriptions.map(p => (
              <div key={p.prescriptionId} className="bg-white border border-gray-200 rounded-lg shadow-sm p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-sm">{p.patientName}</p>
                    <p className="text-xs text-gray-500 font-mono">{p.prescriptionNumber}</p>
                  </div>
                  {getStatusBadge(p.status)}
                </div>
                <div className="flex justify-between items-center text-xs text-gray-600 mb-3">
                  <span>Dr: {p.doctorId}</span>
                  <span>{new Date(p.prescriptionDate).toLocaleDateString()}</span>
                </div>
                <button onClick={() => viewDetails(p.appointmentId)} className="w-full touch-target bg-blue-50 text-primary-blue rounded-md flex items-center justify-center gap-2 text-sm font-medium hover:bg-blue-100 transition-colors">
                  <Eye className="w-4 h-4" /> View Details
                </button>
              </div>
            ))}
            {filteredPrescriptions.length === 0 && (
              <div className="text-center py-8 bg-white border border-gray-200 rounded-lg shadow-sm">
                <p className="text-gray-500 text-sm">No prescriptions found</p>
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-800 text-white">
                <tr><th className="p-3 text-left text-xs sm:text-sm">#</th><th className="p-3 text-left text-xs sm:text-sm">Patient</th><th className="p-3 text-left text-xs sm:text-sm">Doctor</th><th className="p-3 text-left text-xs sm:text-sm">Date</th><th className="p-3 text-left text-xs sm:text-sm">Status</th><th className="p-3 text-left text-xs sm:text-sm">Action</th></tr>
              </thead>
              <tbody>
                {filteredPrescriptions.map(p => (
                  <tr key={p.prescriptionId} className="border-b hover:bg-gray-50">
                    <td className="p-3 text-xs sm:text-sm font-mono">{p.prescriptionNumber}</td>
                    <td className="p-3 text-xs sm:text-sm">{p.patientName}</td>
                    <td className="p-3 text-xs sm:text-sm">{p.doctorId}</td>
                    <td className="p-3 text-xs sm:text-sm">{new Date(p.prescriptionDate).toLocaleDateString()}</td>
                    <td className="p-3">{getStatusBadge(p.status)}</td>
                    <td className="p-3"><button onClick={() => viewDetails(p.appointmentId)} className="touch-target-sm flex items-center justify-center text-primary-blue p-1.5"><Eye className="w-4 h-4 sm:w-5 sm:h-5" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showDetailsModal && selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50">
          <div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-lg sm:mx-4 max-h-[90vh] overflow-y-auto">
            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div>
            <h2 className="text-lg sm:text-xl font-bold">Prescription Details</h2>
            <p className="text-gray-500 font-mono">{selectedPrescription.prescriptionNumber}</p>
            <div className="bg-gray-50 p-3 rounded-lg my-4"><p><strong>Patient:</strong> {selectedPrescription.patientName}</p><p><strong>Doctor:</strong> {selectedPrescription.doctorId}</p><p><strong>Date:</strong> {new Date(selectedPrescription.prescriptionDate).toLocaleDateString()}</p></div>
            <h3 className="font-semibold mb-2">Medicines:</h3>
            {selectedPrescription.items?.map(item => (<div key={item.itemId} className="border p-2 rounded mb-2"><p><strong>{item.medicineName}</strong> - {item.quantity} units</p><p className="text-sm text-gray-600">{item.dosage} - {item.frequency} for {item.duration} days</p></div>))}
            {selectedPrescription.status === 'PENDING' && <button onClick={() => dispensePrescription(selectedPrescription.prescriptionId)} disabled={dispensing} className="btn-success touch-target w-full mt-4">{dispensing ? 'Processing...' : 'Dispense Prescription'}</button>}
            <button onClick={() => setShowDetailsModal(false)} className="btn-secondary touch-target w-full mt-2">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;