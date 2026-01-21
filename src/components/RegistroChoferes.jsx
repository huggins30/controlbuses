import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

function RegistroChoferes() {
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    fecha_vencimiento_licencia: '',
    telefono: ''
  })

  const [choferes, setChoferes] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingChoferes, setLoadingChoferes] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [editingId, setEditingId] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [choferToDelete, setChoferToDelete] = useState(null)

  useEffect(() => {
    fetchChoferes()
  }, [])

  const fetchChoferes = async () => {
    setLoadingChoferes(true)
    try {
      const { data, error } = await supabase
        .from('choferes')
        .select('*')
        .order('nombre', { ascending: true })

      if (error) throw error
      setChoferes(data || [])
    } catch (error) {
      console.error('Error al cargar choferes:', error)
      setMessage({ type: 'error', text: 'Error al cargar la lista de choferes' })
    } finally {
      setLoadingChoferes(false)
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
      nombre: formData.nombre.trim(),
      cedula: formData.cedula.trim(),
      fecha_vencimiento_licencia: formData.fecha_vencimiento_licencia.trim() || null,
      telefono: formData.telefono.trim() || null
    }

    if (!payload.nombre || !payload.cedula) {
      setMessage({ type: 'error', text: 'Nombre y Cédula son obligatorios' })
      setLoading(false)
      return
    }

    try {
      if (editingId) {
        const { error } = await supabase
          .from('choferes')
          .update(payload)
          .eq('id', editingId)
        if (error) throw error
        setMessage({ type: 'success', text: '¡Chofer actualizado correctamente!' })
      } else {
        const { error } = await supabase
          .from('choferes')
          .insert([payload])
        if (error) throw error
        setMessage({ type: 'success', text: '¡Chofer registrado con éxito!' })
      }

      handleCancelEdit()
      fetchChoferes()
    } catch (error) {
      console.error('Error detallado:', error)
      if (error.code === '23505') {
        setMessage({ type: 'error', text: 'Esa cédula ya está registrada.' })
      } else {
        setMessage({ type: 'error', text: error.message })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (chofer) => {
    setEditingId(chofer.id)
    setFormData({
      nombre: String(chofer.nombre || ''),
      cedula: String(chofer.cedula || ''),
      fecha_vencimiento_licencia: String(chofer.fecha_vencimiento_licencia || ''),
      telefono: String(chofer.telefono || '')
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteClick = (chofer) => {
    setChoferToDelete(chofer)
    setShowDeleteModal(true)
  }

  const handleConfirmDelete = async () => {
    setLoading(true)
    try {
      const { error } = await supabase.from('choferes').delete().eq('id', choferToDelete.id)
      if (error) throw error
      fetchChoferes()
      setShowDeleteModal(false)
      setMessage({ type: 'success', text: 'Chofer eliminado correctamente' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  const handleCancelEdit = () => {
    setFormData({ nombre: '', cedula: '', fecha_vencimiento_licencia: '', telefono: '' })
    setEditingId(null)
  }

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 font-sans text-slate-900">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center text-slate-800 mb-8">Gestión de Choferes</h2>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} key={editingId || 'new'} className="bg-white p-6 rounded-xl shadow-lg mb-10 border border-gray-200">
          <h3 className="text-lg font-bold text-blue-600 mb-4 border-b pb-2">
            {editingId ? 'Editar Chofer' : 'Registrar Nuevo Chofer'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Nombre Completo *</label>
              <input
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Juan Pérez"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Cédula *</label>
              <input
                name="cedula"
                value={formData.cedula}
                onChange={handleChange}
                required
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="123456789"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Fecha Vencimiento Licencia</label>
              <input
                name="fecha_vencimiento_licencia"
                type="date"
                value={formData.fecha_vencimiento_licencia}
                onChange={handleChange}
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="flex flex-col">
              <label className="text-sm font-bold text-gray-700 mb-1">Teléfono</label>
              <input
                name="telefono"
                type="text"
                value={formData.telefono}
                onChange={handleChange}
                className="p-2.5 bg-white border border-gray-300 rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ej: +1234567890"
              />
            </div>
          </div>

          <div className="mt-6 flex gap-3 justify-end">
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="px-4 py-2 bg-gray-500 text-white rounded-lg font-bold hover:bg-gray-600">Cancelar</button>
            )}
            <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:bg-blue-300">
              {loading ? 'Guardando...' : editingId ? 'Actualizar Chofer' : 'Guardar Chofer'}
            </button>
          </div>

          {message.text && (
            <div className={`mt-4 p-3 rounded-lg text-center font-bold ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              {message.text}
            </div>
          )}
        </form>

        {/* TABLA DE CHOFERES */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
          <table className="w-full text-left">
            <thead className="bg-slate-800 text-white text-sm">
              <tr>
                <th className="p-4">Nombre</th>
                <th className="p-4">Cédula</th>
                <th className="p-4">Teléfono</th>
                <th className="p-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loadingChoferes ? (
                <tr><td colSpan="4" className="p-4 text-center">Cargando choferes...</td></tr>
              ) : choferes.length === 0 ? (
                <tr><td colSpan="4" className="p-4 text-center text-gray-500">No hay choferes registrados</td></tr>
              ) : (
                choferes.map(chofer => (
                  <tr key={chofer.id} className="hover:bg-gray-50 text-slate-700">
                    <td className="p-4 font-bold">{chofer.nombre}</td>
                    <td className="p-4">{chofer.cedula}</td>
                    <td className="p-4 text-sm">{chofer.fecha_vencimiento_licencia ? new Date(chofer.fecha_vencimiento_licencia).toLocaleDateString('es-ES') : '-'}</td>
                    <td className="p-4 text-sm">{chofer.telefono || '-'}</td>
                    <td className="p-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(chofer)}
                          className="px-3 py-1 bg-blue-600 text-white rounded-md text-xs font-medium hover:bg-blue-700 transition-colors"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteClick(chofer)}
                          className="px-3 py-1 bg-red-600 text-white rounded-md text-xs font-medium hover:bg-red-700 transition-colors"
                        >
                          Borrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ELIMINAR */}
      {showDeleteModal && choferToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-xl max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-slate-800">¿Confirmar eliminación?</h3>
            <p className="text-gray-600 mb-6">Se eliminará al chofer <strong>{choferToDelete.nombre}</strong> (Cédula: {choferToDelete.cedula}) permanentemente.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-2 bg-gray-200 rounded-lg font-bold hover:bg-gray-300">No, cancelar</button>
              <button onClick={handleConfirmDelete} disabled={loading} className="flex-1 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 disabled:bg-red-300">
                {loading ? 'Eliminando...' : 'Sí, borrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RegistroChoferes
