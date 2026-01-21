import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { QRCodeSVG } from 'qrcode.react';

// Agregamos export default directamente aquí para evitar errores de referencia
export default function GeneradorQR() {
  const [buses, setBuses] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [qrUrl, setQrUrl] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const { data, error } = await supabase
          .from('buses')
          .select('id, numero_unidad, placa');
        
        if (error) throw error;
        if (data) setBuses(data);
      } catch (error) {
        console.error("Error cargando buses:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchBuses();
  }, []);

  const manejarGeneracion = (e) => {
    const busId = e.target.value;
    if (!busId) {
      setSelectedBus(null);
      setQrUrl('');
      return;
    }

    const busEncontrado = buses.find(b => b.id === busId);
    setSelectedBus(busEncontrado);

    // Esta URL construye la ruta que el chofer usará para enviar su GPS
    const urlParaChofer = `${window.location.origin}/escanear/${busId}`;
    setQrUrl(urlParaChofer);
  };

  if (loading) return <div className="p-10 text-center">Cargando unidades...</div>;

  return (
    <div className="max-w-md mx-auto my-10 p-6 bg-white rounded-2xl shadow-xl border border-gray-200">
      {/* Título único para confirmar que estamos en la vista correcta */}
      <h2 className="text-2xl font-black text-blue-700 mb-6 text-center border-b pb-4">
        PANEL ADMINISTRADOR: <br/>
        <span className="text-slate-800 text-lg">Asignar QR a Unidad</span>
      </h2>

      <div className="mb-6">
        <label className="block text-sm font-bold text-gray-600 mb-2 uppercase">
          Selecciona el Bus para generar código:
        </label>
        <select 
          onChange={manejarGeneracion}
          className="w-full p-3 bg-gray-50 border-2 border-gray-200 rounded-lg font-bold text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="">-- Elija una unidad --</option>
          {buses.map(bus => (
            <option key={bus.id} value={bus.id}>
              Unidad #{bus.numero_unidad} - Placa: {bus.placa}
            </option>
          ))}
        </select>
      </div>

      {qrUrl && selectedBus && (
        <div className="flex flex-col items-center p-6 bg-blue-50 rounded-xl border-2 border-dashed border-blue-200 animate-in fade-in duration-500">
          <QRCodeSVG value={qrUrl} size={200} level={"H"} includeMargin={true} />
          
          <div className="mt-4 text-center">
            <p className="text-xl font-black text-blue-800 uppercase">
              UNIDAD #{selectedBus.numero_unidad}
            </p>
            <p className="text-sm font-mono text-gray-500 bg-white px-2 py-1 rounded border mt-1">
              Placa: {selectedBus.placa}
            </p>
          </div>

          <button 
            onClick={() => window.print()}
            className="mt-6 w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition-all shadow-md active:scale-95"
          >
            🖨️ Imprimir para el Bus
          </button>
          
          <p className="mt-4 text-[10px] text-gray-400 break-all text-center">
            URL del QR: {qrUrl}
          </p>
        </div>
      )}
    </div>
  );
}