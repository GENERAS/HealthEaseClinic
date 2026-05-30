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
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Monthly Reports
          </h1>
          <p className="text-gray-500 text-sm mt-1">Generate and view monthly appointment reports</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="input"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{new Date(2024, m - 1, 1).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input"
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
              className="btn-primary flex items-center gap-2 touch-target"
            >
              <FileText className="w-4 h-4" />
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>

        {report.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
              <div className="bg-primary-blue rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs opacity-90">Total Revenue</p>
                    <p className="text-lg sm:text-xl font-bold truncate">{totalRevenue.toLocaleString()} RWF</p>
                  </div>
                  <DollarSign className="w-6 h-6 opacity-50 flex-shrink-0" />
                </div>
              </div>
              <div className="bg-primary-green rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs opacity-90">Total Appointments</p>
                    <p className="text-lg sm:text-xl font-bold">{totalAppointments}</p>
                  </div>
                  <CalendarIcon className="w-6 h-6 opacity-50 flex-shrink-0" />
                </div>
              </div>
              <div className="bg-purple-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-xs opacity-90">Completed</p>
                    <p className="text-lg sm:text-xl font-bold">{completedAppointments}</p>
                  </div>
                  <Activity className="w-6 h-6 opacity-50 flex-shrink-0" />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Patient Name</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Doctor</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Diagnosis</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Amount</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Payment Date</th>
                  </tr>
                </thead>
                <tbody>
                  {report.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3">{item.patientName}</td>
                      <td className="px-4 py-3">{item.doctorName}</td>
                      <td className="px-4 py-3">{new Date(item.appointmentDate).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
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
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-sm">No data found for selected month. Generate a report to see results.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;