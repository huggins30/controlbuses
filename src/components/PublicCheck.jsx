import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const PublicCheck = () => {
  const { id_bus } = useParams();
  const [message, setMessage] = useState('Iniciando verificación...');
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    const checkIn = async () => {
      if (!id_bus) {
        setMessage('ID de bus no proporcionado.');
        setLoading(false);
        return;
      }

      setMessage('Solicitando permiso de ubicación...');
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true });
        });

        const { latitude, longitude } = position.coords;
        setLocation({ latitude, longitude });
        setMessage(`Ubicación obtenida: Lat ${latitude}, Lon ${longitude}`);

        // Find active assignment for the bus today
        const { data: assignmentData, error: assignmentError } = await supabase
          .from('asignaciones')
          .select('id_chofer, id_ruta')
          .eq('id_bus', id_bus)
          .eq('fecha', new Date().toISOString().slice(0, 10)) // Today's date
          .single();

        if (assignmentError && assignmentError.code !== 'PGRST116') throw assignmentError; // PGRST116 is no rows

        let id_chofer = null;
        if (assignmentData) {
          id_chofer = assignmentData.id_chofer;
        } else {
          setMessage('No se encontró una asignación activa para este bus hoy.');
          // Potentially handle this case: allow scan without active assignment or block it
          // For now, we will proceed without a chofer_id if no assignment is found
        }

        // --- Placeholder for finding the nearest sector ---
        // In a real application, you would fetch Sectores_QR with their lat/lon
        // and calculate the nearest one based on the current location.
        // For this example, we'll use a dummy sector ID.
        const { data: sectorData, error: sectorError } = await supabase
        .from('Sectores_QR')
        .select('id')
        .limit(1);

        if (sectorError) throw sectorError;
        const id_sector = sectorData.length > 0 ? sectorData[0].id : null;

        if (!id_sector) {
          setMessage('No se encontraron sectores QR configurados.');
          setLoading(false);
          return;
        }
        // --- End Placeholder ---

        // Save to Registros_Escaneo
        const { error: insertError } = await supabase
          .from('registros_escaneo')
          .insert([
            {
              id_bus: id_bus,
              id_chofer: id_chofer, // This can be null if no assignment is found
              id_sector: id_sector, // This should be the dynamically found nearest sector
              timestamp: new Date().toISOString(),
              latitud: latitude, // Add latitud to the table if it does not exist
              longitud: longitude, // Add longitud to the table if it does not exist
            },
          ]);

        if (insertError) throw insertError;
        setMessage('Registro de escaneo guardado exitosamente!');

      } catch (err) {
        if (err.code === 1) {
          setMessage('Permiso de ubicación denegado. Por favor, habilita el GPS.');
        } else {
          setMessage('Error durante el proceso de escaneo: ' + err.message);
          console.error('Scan error:', err);
        }
      } finally {
        setLoading(false);
      }
    };
    checkIn();
  }, [id_bus]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4 text-slate-900">
      <div className="bg-white p-8 rounded-xl shadow-lg text-center">
        <h1 className="text-2xl font-bold mb-4">Registro de Escaneo de Bus</h1>
        <p className="text-lg mb-4">{message}</p>
        {loading && (
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mt-4"></div>
        )}
        {location && (
          <p className="text-sm text-gray-600 mt-4">
            Latitud: {location.latitude.toFixed(6)}, Longitud: {location.longitude.toFixed(6)}
          </p>
        )}
      </div>
    </div>
  );
};

export default PublicCheck;