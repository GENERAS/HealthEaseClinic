import React, { useState } from 'react';
import axios from 'axios';
import { FileText, Download, Calendar as CalendarIcon, DollarSign, User, Stethoscope, Activity } from 'lucide-react';

const Reports = () => {
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/reports/monthly?month=${month}&year=${year}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReport(response.data);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = report.reduce((sum, r) => sum + (r.amountPaid || 0), 0);
  const totalAppointments = report.length;
  const completedAppointments = report.filter(r => r.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
            Monthly Reports
          </h1>
          <p className="text-gray-600 mt-1">Generate and view monthly appointment reports</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="input-field"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{new Date(2024, m - 1, 1).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input-field"
            >
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={generateReport}
              disabled={loading}
              className="btn-primary flex items-center gap-2"
            >
              <FileText className="w-5 h-5" />
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>

        {report.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Revenue</p>
                    <p className="text-2xl font-bold">{totalRevenue.toLocaleString()} RWF</p>
                  </div>
                  <DollarSign className="w-8 h-8 opacity-50" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-teal-500 rounded-xl p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Total Appointments</p>
                    <p className="text-2xl font-bold">{totalAppointments}</p>
                  </div>
                  <CalendarIcon className="w-8 h-8 opacity-50" />
                </div>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-90">Completed</p>
                    <p className="text-2xl font-bold">{completedAppointments}</p>
                  </div>
                  <Activity className="w-8 h-8 opacity-50" />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Patient Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Doctor</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Appointment Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Diagnosis</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Amount Paid</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Payment Date</th>
                  </tr>
                </thead>
                <tbody>
                  {report.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3">{item.patientName}</td>
                      <td className="px-4 py-3">{item.doctorName}</td>
                      <td className="px-4 py-3">{new Date(item.appointmentDate).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          item.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-700' :
                          item.status === 'Completed' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">{item.diagnosis || '-'}</td>
                      <td className="px-4 py-3">{item.amountPaid ? `${item.amountPaid.toLocaleString()} RWF` : '-'}</td>
                      <td className="px-4 py-3">{item.paymentDate ? new Date(item.paymentDate).toLocaleDateString() : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {report.length === 0 && !loading && (
          <div className="text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No data found for selected month. Generate a report to see results.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;