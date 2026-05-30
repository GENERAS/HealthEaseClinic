// frontend-project/src/pages/Payments.jsx (UPDATED - Add Mobile Money)

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CreditCard, DollarSign, Calendar, Edit2, Trash2, Plus, Smartphone, Bank, Building } from 'lucide-react';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [formData, setFormData] = useState({ 
    appointmentId: '', 
    amount: '', 
    paymentDate: '',
    paymentMethod: 'Cash',
    mobileMoneyNumber: '',
    mobileMoneyProvider: 'MTN',
    insuranceProvider: '',
    insuranceClaimNumber: '',
    partialPayment: false,
    remainingBalance: ''
  });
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
      
      // Use enhanced endpoint for special payment methods
      const endpoint = paymentMethod === 'Cash' 
        ? 'http://localhost:5000/api/payments'
        : 'http://localhost:5000/api/payments/enhanced';
      
      if (editingPayment) {
        await axios.put(`http://localhost:5000/api/payments/${editingPayment.paymentId}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(endpoint, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchPayments();
      setShowModal(false);
      setEditingPayment(null);
      setFormData({ 
        appointmentId: '', amount: '', paymentDate: '', paymentMethod: 'Cash',
        mobileMoneyNumber: '', mobileMoneyProvider: 'MTN', insuranceProvider: '',
        insuranceClaimNumber: '', partialPayment: false, remainingBalance: ''
      });
    } catch (error) {
      console.error('Error saving payment:', error);
      alert(error.response?.data?.error || 'Error processing payment');
    } finally {
      setLoading(false);
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch(method) {
      case 'Mobile Money': return <Smartphone className="w-4 h-4" />;
      case 'Bank Transfer': return <Building className="w-4 h-4" />;
      case 'Insurance': return <Bank className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Payment Management
          </h1>
          <p className="text-gray-600 mt-1">Track and manage patient payments</p>
        </div>
        <button
          onClick={() => {
            setEditingPayment(null);
            setFormData({ 
              appointmentId: '', amount: '', paymentDate: '', paymentMethod: 'Cash',
              mobileMoneyNumber: '', mobileMoneyProvider: 'MTN', insuranceProvider: '',
              insuranceClaimNumber: '', partialPayment: false, remainingBalance: ''
            });
            setShowModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Record Payment
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-800 text-white">
              <tr>
                <th className="px-6 py-3 text-left">Payment ID</th>
                <th className="px-6 py-3 text-left">Patient</th>
                <th className="px-6 py-3 text-left">Amount (RWF)</th>
                <th className="px-6 py-3 text-left">Method</th>
                <th className="px-6 py-3 text-left">Payment Date</th>
                <th className="px-6 py-3 text-left">Reference</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.paymentId} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium">{payment.paymentId}</td>
                  <td className="px-6 py-4">{payment.patientName}</td>
                  <td className="px-6 py-4">{payment.amount.toLocaleString()} RWF</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      {getPaymentMethodIcon(payment.paymentMethod)}
                      <span>{payment.paymentMethod}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm">{payment.transactionReference || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => {
                        setEditingPayment(payment);
                        setFormData({
                          appointmentId: payment.appointmentId,
                          amount: payment.amount,
                          paymentDate: payment.paymentDate.split('T')[0],
                          paymentMethod: payment.paymentMethod,
                          mobileMoneyNumber: payment.mobileMoneyNumber || '',
                          mobileMoneyProvider: payment.mobileMoneyProvider || 'MTN',
                          insuranceProvider: payment.insuranceProvider || '',
                          insuranceClaimNumber: payment.insuranceClaimNumber || '',
                          partialPayment: payment.partialPayment || false,
                          remainingBalance: payment.remainingBalance || ''
                        });
                        setShowModal(true);
                      }} className="text-blue-600 hover:text-blue-800">
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button onClick={() => {
                        if (confirm('Delete this payment?')) {
                          axios.delete(`http://localhost:5000/api/payments/${payment.paymentId}`, {
                            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                          }).then(() => fetchPayments());
                        }
                      }} className="text-red-600 hover:text-red-800">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal with Mobile Money Option */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4 my-8">
            <h2 className="text-xl font-bold mb-4">{editingPayment ? 'Edit Payment' : 'Record Payment'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select
                value={formData.appointmentId}
                onChange={(e) => setFormData({ ...formData, appointmentId: e.target.value })}
                className="input-field"
                required
                disabled={editingPayment}
              >
                <option value="">Select Appointment</option>
                {appointments.map(app => (
                  <option key={app.appointmentId} value={app.appointmentId}>
                    #{app.appointmentId} - {app.patientName} ({app.doctorSpecialty})
                  </option>
                ))}
              </select>
              
              <input
                type="number"
                placeholder="Amount (RWF)"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input-field"
                required
              />
              
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                className="input-field"
                required
              >
                <option value="Cash">💵 Cash</option>
                <option value="Mobile Money">📱 Mobile Money</option>
                <option value="Bank Transfer">🏦 Bank Transfer</option>
                <option value="Insurance">🛡️ Insurance</option>
              </select>

              {/* Mobile Money Fields */}
              {formData.paymentMethod === 'Mobile Money' && (
                <>
                  <select
                    value={formData.mobileMoneyProvider}
                    onChange={(e) => setFormData({ ...formData, mobileMoneyProvider: e.target.value })}
                    className="input-field"
                  >
                    <option value="MTN">MTN MoMo</option>
                    <option value="Airtel">Airtel Money</option>
                  </select>
                  <input
                    type="tel"
                    placeholder="Phone Number (e.g., 0788XXXXXX)"
                    value={formData.mobileMoneyNumber}
                    onChange={(e) => setFormData({ ...formData, mobileMoneyNumber: e.target.value })}
                    className="input-field"
                  />
                </>
              )}

              {/* Insurance Fields */}
              {formData.paymentMethod === 'Insurance' && (
                <>
                  <input
                    type="text"
                    placeholder="Insurance Provider"
                    value={formData.insuranceProvider}
                    onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                    className="input-field"
                  />
                  <input
                    type="text"
                    placeholder="Claim Number"
                    value={formData.insuranceClaimNumber}
                    onChange={(e) => setFormData({ ...formData, insuranceClaimNumber: e.target.value })}
                    className="input-field"
                  />
                </>
              )}

              <input
                type="date"
                value={formData.paymentDate}
                onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                className="input-field"
                required
              />

              {/* Partial Payment Option */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="partialPayment"
                  checked={formData.partialPayment}
                  onChange={(e) => setFormData({ ...formData, partialPayment: e.target.checked })}
                />
                <label htmlFor="partialPayment" className="text-sm text-gray-700">Partial Payment</label>
              </div>

              {formData.partialPayment && (
                <input
                  type="number"
                  placeholder="Remaining Balance"
                  value={formData.remainingBalance}
                  onChange={(e) => setFormData({ ...formData, remainingBalance: e.target.value })}
                  className="input-field"
                />
              )}
              
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary flex-1">
                  {loading ? 'Processing...' : (editingPayment ? 'Update Payment' : 'Record Payment')}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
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