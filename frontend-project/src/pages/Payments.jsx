import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, DollarSign, Calendar, Edit2, Trash2, Plus } from 'lucide-react';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [formData, setFormData] = useState({ appointmentId: '', amount: '', paymentDate: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPayments();
    fetchAppointments();
  }, []);

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/payments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/appointments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (editingPayment) {
        await axios.put(`http://localhost:5000/api/payments/${editingPayment.paymentId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post('http://localhost:5000/api/payments', formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchPayments();
      setShowModal(false);
      setEditingPayment(null);
      setFormData({ appointmentId: '', amount: '', paymentDate: '' });
    } catch (error) {
      console.error('Error saving payment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this payment?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/payments/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchPayments();
      } catch (error) {
        console.error('Error deleting payment:', error);
      }
    }
  };

  const handleEdit = (payment) => {
    setEditingPayment(payment);
    setFormData({
      appointmentId: payment.appointmentId,
      amount: payment.amount,
      paymentDate: payment.paymentDate.split('T')[0]
    });
    setShowModal(true);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Payment Management
          </h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage patient payments</p>
        </div>
        <button
          onClick={() => {
            setEditingPayment(null);
            setFormData({ appointmentId: '', amount: '', paymentDate: '' });
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2 touch-target"
        >
          <Plus className="w-4 h-4" />
          Record Payment
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Payment ID</th>
                <th className="px-4 py-3 text-left font-medium">Appointment ID</th>
                <th className="px-4 py-3 text-left font-medium">Amount (RWF)</th>
                <th className="px-4 py-3 text-left font-medium">Payment Date</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.paymentId} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{payment.paymentId}</td>
                  <td className="px-4 py-3">{payment.appointmentId}</td>
                  <td className="px-4 py-3">{payment.amount.toLocaleString()} RWF</td>
                  <td className="px-4 py-3">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(payment)} className="touch-target-sm text-primary-blue hover:text-primary-blue/80 flex items-center justify-center p-1.5">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(payment.paymentId)} className="touch-target-sm text-red-600 hover:text-red-800 flex items-center justify-center p-1.5">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h2 className="text-lg font-bold mb-4">{editingPayment ? 'Edit Payment' : 'Record Payment'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.appointmentId}
                onChange={(e) => setFormData({ ...formData, appointmentId: e.target.value })}
                className="input"
                required
                disabled={editingPayment}
              >
                <option value="">Select Appointment</option>
                {appointments.map(app => (
                  <option key={app.appointmentId} value={app.appointmentId}>
                    {app.appointmentId} - {app.patientName} with {app.doctorSpecialty}
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                placeholder="Amount (RWF)"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input"
                required
              />
              
              <input
                type="date"
                value={formData.paymentDate}
                onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                className="input"
                required
              />
              
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1 touch-target">
                  {loading ? 'Saving...' : (editingPayment ? 'Update Payment' : 'Record Payment')}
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

export default Payments;