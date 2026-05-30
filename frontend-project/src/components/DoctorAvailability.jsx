import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const DoctorAvailability = ({ doctorId, onClose }) => {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  useEffect(() => {
    fetchAvailability();
  }, [doctorId]);
  
  const fetchAvailability = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/doctors/${doctorId}/availability`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAvailability(response.data);
    } catch (error) {
      console.error('Error fetching availability:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const saveAvailability = async (day, startTime, endTime, isAvailable) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/doctors/availability', {
        doctorId,
        dayOfWeek: day,
        startTime,
        endTime,
        isAvailable
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAvailability();
      setEditing(null);
    } catch (error) {
      console.error('Error saving availability:', error);
    }
  };
  
  const getAvailabilityForDay = (day) => {
    return availability.find(a => a.dayOfWeek === day);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center z-50">
      <div className="bg-white rounded-t-lg sm:rounded-lg p-5 sm:p-6 w-full sm:max-w-2xl sm:mx-4 max-h-[90vh] overflow-y-auto">
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4 sm:hidden"></div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl sm:text-2xl font-bold">Doctor Working Hours</h2>
          <button onClick={onClose} className="touch-target flex items-center justify-center p-2 text-gray-500 hover:text-gray-700 rounded-lg">✕</button>
        </div>
        
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <div className="space-y-3">
            {days.map(day => {
              const schedule = getAvailabilityForDay(day);
              const isEditing = editing === day;
              
              return (
                <div key={day} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold w-28">{day}</span>
                      {schedule && schedule.isAvailable ? (
                        <div className="flex items-center gap-2 text-green-600">
                          <Clock className="w-4 h-4" />
                          <span>{schedule.startTime.slice(0,5)} - {schedule.endTime.slice(0,5)}</span>
                          <CheckCircle className="w-4 h-4" />
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-red-600">
                          <XCircle className="w-4 h-4" />
                          <span>Not Working</span>
                        </div>
                      )}
                    </div>
                    
                    {!isEditing ? (
                      <button
                        onClick={() => setEditing(day)}
                        className="touch-target text-primary-blue hover:text-primary-blue/80 text-sm px-2 rounded-md"
                      >
                        Edit
                      </button>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        <input
                          type="time"
                          defaultValue={schedule?.startTime || '09:00'}
                          id={`start-${day}`}
                          className="border rounded px-2 py-1 text-sm touch-target"
                        />
                        <input
                          type="time"
                          defaultValue={schedule?.endTime || '17:00'}
                          id={`end-${day}`}
                          className="border rounded px-2 py-1 text-sm touch-target"
                        />
                        <button
                          onClick={() => {
                            const start = document.getElementById(`start-${day}`).value;
                            const end = document.getElementById(`end-${day}`).value;
                            saveAvailability(day, start, end, true);
                          }}
                          className="bg-green-500 text-white touch-target px-3 py-1 rounded text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => saveAvailability(day, null, null, false)}
                          className="bg-red-500 text-white touch-target px-3 py-1 rounded text-sm"
                        >
                          Off
                        </button>
                        <button
                          onClick={() => setEditing(null)}
                          className="bg-gray-300 touch-target px-3 py-1 rounded text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorAvailability;