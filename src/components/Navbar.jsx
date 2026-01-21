import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Buses', path: '/buses' },
    { name: 'Choferes', path: '/choferes' },
    { name: 'Despacho', path: '/despacho' },
    { name: 'Rutas', path: '/rutas' },
  ];

  return (
    <nav className="bg-gray-800 p-4 shadow-md">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="text-white text-2xl font-bold">
          Control de Flota
        </div>
        <div className="flex space-x-4">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors
                ${location.pathname === item.path
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
