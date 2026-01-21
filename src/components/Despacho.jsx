import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const Despacho = () => {
  const [buses, setBuses] = useState([]);
  const [choferes, setChoferes] = useState([]);
  const [rutas, setRutas] = useState([]);
  const [selectedBus, setSelectedBus] = useState('');
  const [selectedChofer, setSelectedChofer] = useState('');
  const [selectedRuta, setSelectedRuta] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data: busesData, error: busesError } = await supabase.from('buses').select('id, numero_unidad');
        const { data: choferesData, error: choferesError } = await supabase.from('choferes').select('id, nombre');
        const { data: rutasData, error: rutasError } = await supabase.from('ruta').select('id, nombre');

        if (busesError) throw busesError;
        if (choferesError) throw choferesError;
        if (rutasError) throw rutasError;

        setBuses(busesData);
        setChoferes(choferesData);
        setRutas(rutasData);
      } catch (err) {
        setError('Error fetching data: ' + err.message);
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedBus || !selectedChofer || !selectedRuta) {
      setError('Por favor, selecciona un Bus, un Chofer y una Ruta.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('asignaciones')
        .insert([
          {
            id_bus: selectedBus,
            id_chofer: selectedChofer,
            id_ruta: selectedRuta,
            fecha: new Date().toISOString().slice(0, 10), // Current date in YYYY-MM-DD format
          },
        ]);

      if (error) throw error;
      setSuccess('Asignación guardada exitosamente!');
      setSelectedBus('');
      setSelectedChofer('');
      setSelectedRuta('');
    } catch (err) {
      setError('Error al guardar la asignación: ' + err.message);
      console.error('Error saving assignment:', err);
    }
  };

  if (loading) return <div className="text-slate-900">Cargando...</div>;

  return (
    <div className="container mx-auto p-4 text-slate-900">
      <h1 className="text-2xl font-bold mb-4">Módulo de Despacho</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow-md">
        <div className="mb-4">
          <label htmlFor="bus" className="block text-sm font-bold mb-2">Seleccionar Bus:</label>
          <select
            id="bus"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:shadow-outline bg-white"
            value={selectedBus}
            onChange={(e) => setSelectedBus(e.target.value)}
          >
            <option value="">-- Selecciona un Bus --</option>
            {buses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.numero_unidad}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="chofer" className="block text-sm font-bold mb-2">Seleccionar Chofer:</label>
          <select
            id="chofer"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:shadow-outline bg-white"
            value={selectedChofer}
            onChange={(e) => setSelectedChofer(e.target.value)}
          >
            <option value="">-- Selecciona un Chofer --</option>
            {choferes.map((chofer) => (
              <option key={chofer.id} value={chofer.id}>
                {chofer.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="ruta" className="block text-sm font-bold mb-2">Seleccionar Ruta:</label>
          <select
            id="ruta"
            className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:shadow-outline bg-white"
            value={selectedRuta}
            onChange={(e) => setSelectedRuta(e.target.value)}
          >
            <option value="">-- Selecciona una Ruta --</option>
            {rutas.map((ruta) => (
              <option key={ruta.id} value={ruta.id}>
                {ruta.nombre}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && <p className="text-green-500 mb-4">{success}</p>}

        <button
          type="submit"
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
        >
          Guardar Asignación
        </button>
      </form>
    </div>
  );
};

export default Despacho;