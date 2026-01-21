import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Importante para la navegación
import { supabase } from '../lib/supabase';
import { 
  TruckIcon, 
  UsersIcon, 
  PlayCircleIcon, 
  PlusCircleIcon, 
  UserPlusIcon, 
  MapIcon,
  QrCodeIcon 
} from '@heroicons/react/24/solid';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Solución para iconos de Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

function Dashboard() {
  const navigate = useNavigate(); // Hook para navegar entre rutas
  const [totalBuses, setTotalBuses] = useState(0);
  const [totalChoferes, setTotalChoferes] = useState(0);
  const [unidadesActivas, setUnidadesActivas] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busLocations, setBusLocations] = useState([]);
  const [mapCenter, setMapCenter] = useState([-0.180653, -78.467829]); 

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Total de buses
        const { count: busesCount, error: busesError } = await supabase
          .from('buses')
          .select('id', { count: 'exact' });
        if (busesError) throw busesError;
        setTotalBuses(busesCount || 0);

        // 2. Total de choferes
        const { count: choferesCount, error: choferesError } = await supabase
          .from('choferes')
          .select('id', { count: 'exact' });
        if (choferesError) throw choferesError;
        setTotalChoferes(choferesCount || 0);

        // 3. Unidades activas (Asignaciones de hoy)
        const { count: activeCount, error: assignError } = await supabase
          .from('asignaciones')
          .select('id', { count: 'exact' })
          .eq('fecha', new Date().toISOString().slice(0, 10));
        if (assignError) throw assignError;
        setUnidadesActivas(activeCount || 0);

        // 4. Ubicaciones en tiempo real
        const { data: locationsData, error: locError } = await supabase
          .from('registros_escaneo')
          .select(`
            id,
            latitud,
            longitud,
            buses (numero_unidad),
            choferes (nombre),
            ruta (nombre)
          `)
          .order('created_at', { ascending: false })
          .limit(15);

        if (locError) throw locError;

        const formatted = (locationsData || []).map(loc => ({
          id: loc.id,
          latitud: loc.latitud,
          longitud: loc.longitud,
          numero_unidad: loc.buses?.numero_unidad || 'S/N',
          chofer_nombre: loc.choferes?.nombre || 'N/A',
          ruta_nombre: loc.ruta?.nombre || 'Sin Ruta',
        }));

        setBusLocations(formatted);

        if (formatted.length > 0) {
          setMapCenter([formatted[0].latitud, formatted[0].longitud]);
        }

      } catch (error) {
        console.error('Error al cargar dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-8 text-center">Panel de Control General</h2>

        {/* Tarjetas Informativas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between border-l-4 border-blue-500">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Total Buses</p>
              <p className="text-3xl font-black text-slate-800">{totalBuses}</p>
            </div>
            <TruckIcon className="h-12 w-12 text-blue-500 opacity-20" />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between border-l-4 border-green-500">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Choferes</p>
              <p className="text-3xl font-black text-slate-800">{totalChoferes}</p>
            </div>
            <UsersIcon className="h-12 w-12 text-green-500 opacity-20" />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between border-l-4 border-red-500">
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">En Ruta Hoy</p>
              <p className="text-3xl font-black text-slate-800">{unidadesActivas}</p>
            </div>
            <PlayCircleIcon className="h-12 w-12 text-red-500 opacity-20" />
          </div>
        </div>

        {/* Acciones Rápidas */}
        <div className="bg-white p-6 rounded-xl shadow-md mb-8 border border-gray-200">
          <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-2">Acciones Rápidas</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button
              onClick={() => navigate('/buses')}
              className="flex flex-col items-center p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-all border border-blue-200"
            >
              <PlusCircleIcon className="h-8 w-8 mb-2" />
              <span className="font-bold text-xs uppercase">Buses</span>
            </button>
            
            <button
              onClick={() => navigate('/choferes')}
              className="flex flex-col items-center p-4 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-all border border-green-200"
            >
              <UserPlusIcon className="h-8 w-8 mb-2" />
              <span className="font-bold text-xs uppercase">Choferes</span>
            </button>

            <button
              onClick={() => navigate('/rutas')}
              className="flex flex-col items-center p-4 bg-orange-50 text-orange-700 rounded-xl hover:bg-orange-100 transition-all border border-orange-200"
            >
              <MapIcon className="h-8 w-8 mb-2" />
              <span className="font-bold text-xs uppercase">Rutas</span>
            </button>

            <button
              onClick={() => navigate('/generar-qr')}
              className="flex flex-col items-center p-4 bg-yellow-50 text-yellow-700 rounded-xl hover:bg-yellow-100 transition-all border border-yellow-200"
            >
              <QrCodeIcon className="h-8 w-8 mb-2" />
              <span className="font-bold text-xs uppercase">Generar QR</span>
            </button>

            <button
              onClick={() => navigate('/despacho')}
              className="flex flex-col items-center p-4 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-all border border-purple-200"
            >
              <PlayCircleIcon className="h-8 w-8 mb-2" />
              <span className="font-bold text-xs uppercase">Despacho</span>
            </button>
          </div>
        </div>

        {/* Mapa */}
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4 px-2 tracking-tight">Monitoreo Satelital de Flota</h3>
          <div className="h-[500px] w-full rounded-xl overflow-hidden border border-gray-100 shadow-inner">
            {loading ? (
              <div className="h-full w-full flex items-center justify-center bg-gray-50 text-gray-400">
                Cargando mapa en tiempo real...
              </div>
            ) : (
              <MapContainer center={mapCenter} zoom={13} className="h-full w-full">
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                {busLocations.map((bus) => (
                  <Marker key={bus.id} position={[bus.latitud, bus.longitud]}>
                    <Popup>
                      <div className="text-sm p-1">
                        <p className="font-black text-blue-600 border-b mb-1 uppercase">Unidad {bus.numero_unidad}</p>
                        <p className="text-gray-700"><b>Chofer:</b> {bus.chofer_nombre}</p>
                        <p className="text-gray-700"><b>Ruta:</b> {bus.ruta_nombre}</p>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;