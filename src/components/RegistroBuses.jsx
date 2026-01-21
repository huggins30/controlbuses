import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
// Se corrige el import para evitar el error de SyntaxError
import { QRCodeSVG } from 'qrcode.react'

function RegistroBuses() {
  const [formData, setFormData] = useState({
    placa: '',
    numero_unidad: '',
    modelo: '',
    capacidad_sentados: '',
    capacidad_parados: ''
  })

  const [buses, setBuses] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingBuses, setLoadingBuses] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [editingId, setEditingId] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [busToDelete, setBusToDelete] = useState(null)

  useEffect(() => {
    fetchBuses()
  }, [])

  const fetchBuses = async () => {
    setLoadingBuses(true)
    try {
      // Nota: Se usa 'Buses' con mayúscula según tu esquema SQL
      const { data, error } = await supabase
        .from('buses')
        .select('*')
        .order('numero_unidad', { ascending: true })

      if (error) throw error
      setBuses(data || [])
    } catch (error) {
      console.error('Error al cargar buses:', error)
      setMessage({ type: 'error', text: 'Error al cargar la lista de buses' })
    } finally {
      setLoadingBuses(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    const payload = {
      placa: formData.placa.toUpperCase().trim(),
      numero_unidad: formData.numero_unidad.trim(),
      modelo: formData.modelo.trim() || null,
      capacidad_sentados: parseInt(formData.capacidad_sentados) || 0,
      capacidad_parados: parseInt(formData.capacidad_parados) || 0
    }

    try {
      if (editingId) {
        const { error } = await supabase
          .from('buses')
          .update(payload)
          .eq('id', editingId)
        if (error) throw error
        setMessage({ type: 'success', text: '¡Unidad actualizada correctamente!' })
      } else {
        const { error } = await supabase
          .from('buses')
          .insert([payload])
        if (error) throw error
        setMessage({ type: 'success', text: '¡Unidad registrada con éxito!' })
      }

      handleCancelEdit()
      fetchBuses()
    } catch (error) {
      if (error.code === '23505') {
        setMessage({ type: 'error', text: 'La placa o número de unidad ya existe.' })
      } else {
        setMessage({ type: 'error', text: error.message })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (bus) => {
    setEditingId(bus.id)
    setFormData({
      placa: String(bus.placa || ''),
      numero_unidad: String(bus.numero_unidad || ''),
      modelo: String(bus.modelo || ''),
      capacidad_sentados: bus.capacidad_sentados != null ? String(bus.capacidad_sentados) : '',
      capacidad_parados: bus.capacidad_parados != null ? String(bus.capacidad_parados) : ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteClick = (bus) => {
    setBusToDelete(bus)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.from('buses').delete().eq('id', busToDelete.id)
      if (error) throw error
      fetchBuses()
      setShowDeleteModal(false)
      setMessage({ type: 'success', text: 'Bus eliminado correctamente' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setFormData({ placa: '', numero_unidad: '', modelo: '', capacidad_sentados: '', capacidad_parados: '' })
    setEditingId(null)
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 font-sans text-slate-900">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center text-slate-800 mb-8">Gestión de Unidades (Buses)</h2>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg mb-10 border border-gray-200">
          <h3 className="text-lg font-bold text-blue-600 mb-4 border-b pb-2">
            {editingId ? 'Editar Unidad' : 'Registrar Nueva Unidad'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Placa *</label>
              <input
                name="placa"
                value={formData.placa}
                onChange={handleChange}
                required
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="ABC-123"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Nro. de Unidad *</label>
              <input
                name="numero_unidad"
                value={formData.numero_unidad}
                onChange={handleChange}
                required
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="001"
              />
            </div>
            <div className="flex flex-col md:col-span-2">
              <label className="text-sm font-bold text-gray-700 mb-1">Modelo</label>
              <input
                name="modelo"
                value={formData.modelo}
                onChange={handleChange}
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ej: Mercedes Benz Sprinter"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Cap. Sentados</label>
              <input
                name="capacidad_sentados"
                type="number"
                value={formData.capacidad_sentados}
                onChange={handleChange}
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Cap. Parados</label>
              <input
                name="capacidad_parados"
                type="number"
                value={formData.capacidad_parados}
                onChange={handleChange}
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3 justify-end">
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-500 text-white rounded-lg font-bold">Cancelar</button>
            )}
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:bg-blue-300">
              {loading ? 'Guardando...' : editingId ? 'Actualizar' : 'Guardar Unidad'}
            </button>
          </div>

          {message.text && (
            <div className={`mt-4 p-3 rounded-lg text-center font-bold ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {message.text}
            </div>
          )}
        </form>

        {/* TABLA */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-800 text-white text-sm">
                <tr>
                  <th className="p-4">Unidad</th>
                  <th className="p-4">Placa</th>
                  <th className="p-4">Modelo</th>
                  <th className="p-4 text-center">QR de Control</th>
                  <th className="p-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loadingBuses ? (
                  <tr><td colSpan="5" className="p-4 text-center">Cargando unidades...</td></tr>
                ) : buses.length === 0 ? (
                  <tr><td colSpan="5" className="p-4 text-center">No hay buses registrados</td></tr>
                ) : buses.map(bus => (
                  <tr key={bus.id} className="hover:bg-gray-50 text-slate-700">
                    <td className="p-4 font-bold text-blue-600">{bus.numero_unidad}</td>
                    <td className="p-4">{bus.placa}</td>
                    <td className="p-4 text-sm">{bus.modelo || '-'}</td>
                    <td className="p-4">
                      <div className="flex justify-center bg-white p-1 rounded-md border border-gray-100 shadow-sm w-fit mx-auto">
                        <QRCodeSVG 
                          value={`${window.location.origin}/track/${bus.id}`}
                          size={64}
                          level="H"
                          includeMargin={false}
                        />
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(bus)}
                          className="px-3 py-1 bg-amber-500 text-white rounded-md text-xs font-bold hover:bg-amber-600 transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteClick(bus)}
                          className="px-3 py-1 bg-red-600 text-white rounded-md text-xs font-bold hover:bg-red-700 transition-colors"
                        >
                          Borrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL ELIMINAR */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-slate-800">¿Confirmar eliminación?</h3>
            <p className="text-gray-600 mb-6">Se eliminará la unidad <strong>{busToDelete?.numero_unidad}</strong> permanentemente.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-2 bg-gray-200 rounded-lg font-bold">No, cancelar</button>
              <button onClick={handleConfirmDelete} className="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold">Sí, borrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RegistroBuses;