import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function RegistroRutas() {
  const [rutas, setRutas] = useState([])
  const [loading, setLoading] = useState(false)
  const [nombreRuta, setNombreRuta] = useState('')
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    fetchRutas()
  }, [])

  const fetchRutas = async () => {
    // Usamos 'ruta' en singular para coincidir con tu BD
    const { data, error } = await supabase
      .from('ruta')
      .select('id, nombre')
      .order('nombre', { ascending: true })
    
    if (!error) setRutas(data || [])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      const { error } = await supabase
        .from('ruta')
        .insert([{ nombre: nombreRuta }])

      if (error) throw error
      
      setMessage({ type: 'success', text: '¡Ruta registrada con éxito!' })
      setNombreRuta('')
      fetchRutas()
    } catch (error) {
      setMessage({ type: 'error', text: 'Error: ' + error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6 text-slate-900">
      <h2 className="text-3xl font-extrabold mb-8 text-center text-slate-800">Control de Rutas</h2>
      
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg mb-10 border border-gray-200">
        <div className="flex flex-col mb-4">
          <label className="text-sm font-bold text-gray-700 mb-2">Nombre de la Ruta / Trayecto</label>
          <input
            required
            placeholder="Ej: Ruta 101 - Hospital Central"
            className="p-3 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            value={nombreRuta}
            onChange={(e) => setNombreRuta(e.target.value)}
          />
        </div>
        <button 
          type="submit" 
          disabled={loading}
          className="w-full md:w-auto px-8 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors disabled:bg-blue-300"
        >
          {loading ? 'Guardando...' : 'Añadir Ruta'}
        </button>

        {message.text && (
          <div className={`mt-4 p-3 rounded-lg text-center font-bold ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {message.text}
          </div>
        )}
      </form>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <table className="w-full text-left">
          <thead className="bg-slate-800 text-white">
            <tr>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">ID</th>
              <th className="p-4 uppercase text-xs font-bold tracking-wider">Nombre de la Ruta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rutas.length === 0 ? (
              <tr><td colSpan="2" className="p-4 text-center text-gray-500">No hay rutas registradas</td></tr>
            ) : (
              rutas.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="p-4 text-xs text-gray-400 font-mono">{r.id.substring(0, 8)}...</td>
                  <td className="p-4 font-semibold text-slate-700">{r.nombre}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default RegistroRutas