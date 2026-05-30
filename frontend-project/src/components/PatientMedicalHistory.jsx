import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Heart, Pill, AlertTriangle, Calendar, FileText } from 'lucide-react';

const PatientMedicalHistory = ({ patientId, onClose }) => {
  const [patient, setPatient] = useState(null);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRecordForm, setShowRecordForm] = useState(false);
  
  useEffect(() => {
    fetchPatientDetails();
    fetchMedicalRecords();
  }, [patientId]);
  
  const fetchPatientDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/patients/${patientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPatient(response.data);
    } catch (error) {
      console.error('Error fetching patient:', error);
    }
  };
  
  const fetchMedicalRecords = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/medical-records/patient/${patientId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMedicalRecords(response.data);
    } catch (error) {
      console.error('Error fetching medical records:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50">
      <div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-4xl sm:mx-4 max-h-[90vh] overflow-y-auto">
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl sm:text-2xl font-bold">Patient Medical History</h2>
          <button onClick={onClose} className="touch-target flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 rounded-lg">✕</button>
        </div>
        
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <>
            {/* Patient Information */}
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <h3 className="font-bold text-lg mb-3">{patient?.names}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Patient ID:</span>
                  <p className="font-medium">{patient?.patientId}</p>
                </div>
                <div>
                  <span className="text-gray-500">Medical File:</span>
                  <p className="font-medium">{patient?.medicalFileNumber}</p>
                </div>
                <div>
                  <span className="text-gray-500">Blood Type:</span>
                  <p className="font-medium">{patient?.bloodType || 'Not recorded'}</p>
                </div>
                <div>
                  <span className="text-gray-500">Date of Birth:</span>
                  <p className="font-medium">{patient?.dateOfBirth || 'Not recorded'}</p>
                </div>
              </div>
            </div>
            
            {/* Allergies & Chronic Conditions */}
            {(patient?.allergies || patient?.chronicConditions) && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <h3 className="font-semibold">Important Medical Alerts</h3>
                </div>
                {patient?.allergies && (
                  <p className="text-sm mb-2"><strong>Allergies:</strong> {patient.allergies}</p>
                )}
                {patient?.chronicConditions && (
                  <p className="text-sm"><strong>Chronic Conditions:</strong> {patient.chronicConditions}</p>
                )}
              </div>
            )}
            
            {/* Medical Records Timeline */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">Visit History</h3>
                <button
                  onClick={() => setShowRecordForm(!showRecordForm)}
                  className="bg-cyan-600 text-white touch-target px-3 py-1 rounded-lg text-sm"
                >
                  + Add Record
                </button>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {medicalRecords.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No medical records found</p>
                ) : (
                  medicalRecords.map(record => (
                    <div key={record.recordId} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-500">
                            {new Date(record.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          Dr. {record.doctorSpecialty}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm mb-3">
                        {record.bloodPressure && (
                          <div><strong>BP:</strong> {record.bloodPressure}</div>
                        )}
                        {record.temperature && (
                          <div><strong>Temp:</strong> {record.temperature}°C</div>
                        )}
                        {record.weight && (
                          <div><strong>Weight:</strong> {record.weight} kg</div>
                        )}
                        {record.height && (
                          <div><strong>Height:</strong> {record.height} cm</div>
                        )}
                      </div>
                      
                      {record.diagnosis && (
                        <div className="mb-2">
                          <strong className="text-sm">Diagnosis:</strong>
                          <p className="text-sm text-gray-700">{record.diagnosis}</p>
                        </div>
                      )}
                      
                      {record.treatment && (
                        <div className="mb-2">
                          <strong className="text-sm">Treatment:</strong>
                          <p className="text-sm text-gray-700">{record.treatment}</p>
                        </div>
                      )}
                      
                      {record.prescription && (
                        <div>
                          <strong className="text-sm">Prescription:</strong>
                          <p className="text-sm text-gray-700">{record.prescription}</p>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PatientMedicalHistory;