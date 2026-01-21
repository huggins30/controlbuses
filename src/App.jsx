import React from 'react'
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import RegistroBuses from './components/RegistroBuses'
import RegistroChoferes from './components/RegistroChoferes'
import Despacho from './components/Despacho'
import GeneradorQR from './components/GeneradorQR'
import RegistroRutas from './components/RegistroRutas'
import PublicCheck from './components/PublicCheck'
import EscaneoChofer from './components/EscaneoChofer' // IMPORTANTE
import './App.css'

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();

  const setCurrentView = (viewName) => {
    const routeMap = {
      'dashboard': '/dashboard',
      'RegistroBuses': '/buses',
      'RegistroChoferes': '/choferes',
      'GeneradorQR': '/generar-qr', // Ajustado a la ruta nueva
      'Despacho': '/despacho',
      'RegistroRutas': '/rutas',
      'buses': '/buses',
      'choferes': '/choferes',
      'rutas': '/rutas'
    };
    const targetPath = routeMap[viewName] || `/${viewName.toLowerCase()}`;
    navigate(targetPath);
  };

  // Ocultamos la Navbar en las vistas de celular (chofer y público)
  const isMobileView = 
    location.pathname.startsWith('/track/') || 
    location.pathname.startsWith('/escanear/');

  return (
    <div className="min-h-screen bg-gray-100 text-slate-900">
      {!isMobileView && <Navbar setCurrentView={setCurrentView} />}
      
      <main className={!isMobileView ? "container mx-auto py-8 px-4" : "w-full min-h-screen"}>
        <Routes>
          <Route path="/" element={<Dashboard setCurrentView={setCurrentView} />} />
          <Route path="/dashboard" element={<Dashboard setCurrentView={setCurrentView} />} />
          <Route path="/buses" element={<RegistroBuses />} />
          <Route path="/choferes" element={<RegistroChoferes />} />
          <Route path="/despacho" element={<Despacho />} />
          <Route path="/rutas" element={<RegistroRutas />} />
          
          {/* NUEVAS RUTAS PARA EL SISTEMA DE RASTREO */}
          <Route path="/generar-qr" element={<GeneradorQR />} />
          <Route path="/escanear/:busId" element={<EscaneoChofer />} />
          
          {/* VISTA PÚBLICA PARA USUARIOS */}
          <Route path="/track/:id_bus" element={<PublicCheck />} />
          
          <Route path="*" element={<Dashboard setCurrentView={setCurrentView} />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;