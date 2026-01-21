import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

function EscaneoChofer() {
  const { busId } = useParams(); 
  const [status, setStatus] = useState('Obteniendo ubicación...');
  const [errorDetails, setErrorDetails] = useState('');

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('Error');
      setErrorDetails('Tu navegador no soporta GPS.');
      return;
    }

    const enviarUbicacion = () => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            // CORRECCIÓN: Convertimos a números explícitos y enviamos solo los campos necesarios
            const { error } = await supabase
              .from('registros_escaneo')
              .insert([
                {
                  id_bus: busId,
                  latitud: parseFloat(latitude),
                  longitud: parseFloat(longitude),
                  timestamp: new Date().toISOString()
                }
              ]);

            if (error) {
              // Si hay error de Supabase (como falta de permisos o columnas requeridas)
              console.error("Error de Supabase:", error);
              setStatus('Error de base de datos');
              setErrorDetails(error.message); 
            } else {
              setStatus('¡ÉXITO!');
              setErrorDetails('Ubicación enviada. Ya puedes cerrar esta ventana.');
            }

          } catch (err) {
            setStatus('Error de conexión');
            setErrorDetails('No se pudo conectar con el servidor.');
          }
        },
        (error) => {
          setStatus('Error de GPS');
          switch(error.code) {
            case error.PERMISSION_DENIED:
              setErrorDetails("Debes permitir el acceso al GPS en tu celular para el rastreo.");
              break;
            case error.POSITION_UNAVAILABLE:
              setErrorDetails("La información de ubicación no está disponible.");
              break;
            case error.TIMEOUT:
              setErrorDetails("Se agotó el tiempo esperando al GPS.");
              break;
            default:
              setErrorDetails("No se pudo obtener tu ubicación.");
          }
        },
        { 
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0 
        }
      );
    };

    if (busId) {
      enviarUbicacion();
    } else {
      setStatus('Error');
      setErrorDetails('No se detectó el ID de la unidad.');
    }
  }, [busId]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-slate-900 text-white">
      <div className="bg-white p-8 rounded-3xl shadow-2xl text-slate-800 max-w-sm w-full">
        <h1 className="text-2xl font-black mb-6 text-blue-600 tracking-tighter">RASTREO DE UNIDAD</h1>
        
        <div className={`text-6xl mb-6 ${status === '¡ÉXITO!' ? 'scale-110' : 'animate-bounce'}`}>
          {status === '¡ÉXITO!' ? '✅' : '📍'}
        </div>

        <h2 className={`text-xl font-bold mb-2 ${
          status === '¡ÉXITO!' ? 'text-green-600' : 
          status.includes('Error') ? 'text-red-600' : 'text-slate-800'
        }`}>
          {status}
        </h2>
        
        <p className="text-gray-600 font-medium text-sm leading-relaxed">
          {errorDetails}
        </p>

        {status === '¡ÉXITO!' && (
          <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-xl">
            <p className="text-green-700 text-xs font-bold uppercase tracking-wider">
              Monitoreo Activo
            </p>
          </div>
        )}
      </div>
      
      <p className="mt-8 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
        ID Unidad: {busId}
      </p>
    </div>
  );
}

export default EscaneoChofer;