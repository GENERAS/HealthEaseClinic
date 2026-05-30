import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  Calendar, 
  CreditCard, 
  FileText, 
  LogOut,
  Activity,
  Menu,
  X,
  Package,
  Pill
} from 'lucide-react';

const Navbar = ({ setIsAuthenticated }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/patients', icon: Users, label: 'Patients' },
    { path: '/doctors', icon: Stethoscope, label: 'Doctors' },
    { path: '/appointments', icon: Calendar, label: 'Appointments' },
    { path: '/payments', icon: CreditCard, label: 'Payments' },
    { path: '/reports', icon: FileText, label: 'Reports' },
    { path: '/services', icon: Activity, label: 'Services' },
    { path: '/pharmacy', icon: Pill, label: 'Pharmacy' },
    { path: '/pharmacy/medicine', icon: Package, label: 'Inventory' },
    { path: '/pharmacy/prescriptions', icon: FileText, label: 'Prescriptions' },
  ];

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/dashboard" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
            <div className="bg-primary-blue p-2 rounded-md">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-800">
              HealthEase Clinic
            </span>
          </Link>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="touch-target flex items-center justify-center p-2 text-gray-600 hover:bg-gray-100 rounded-md"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0 bg-black bg-opacity-30 z-40" onClick={() => setMenuOpen(false)} />
          <div
            ref={menuRef}
            className="fixed right-0 top-0 h-full w-72 bg-white border-l border-gray-200 shadow-lg z-50 overflow-y-auto"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-gray-200">
              <span className="font-semibold text-gray-800">Navigation</span>
              <button
                onClick={() => setMenuOpen(false)}
                className="touch-target-sm flex items-center justify-center p-1.5 text-gray-400 hover:text-gray-600 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col py-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    className={`touch-target flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                      isActive
                        ? 'bg-primary-blue text-white font-medium'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="border-t border-gray-200 px-4 py-4">
              <div className="text-xs text-gray-500 mb-3 truncate">{username}</div>
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="touch-target w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors text-sm"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </>
      )}
    </nav>
  );
};

export default Navbar;
