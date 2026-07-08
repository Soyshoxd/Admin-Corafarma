'use client'

import { doc, setDoc, collection, getDocs } from 'firebase/firestore'
import uploadImageToCloudinary from '../../utils/uploadImages'
import { useState, useEffect } from 'react'
import { db } from '../../firebase/firebase-server'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

const FromCategorias = () => {
  const [nombre, setNombre] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [parentId, setParentId] = useState('')
  const [categoriasPadre, setCategoriasPadre] = useState([])

  const navigate = useNavigate()

  useEffect(() => {
    const fetchCategorias = async () => {
      const snapshot = await getDocs(collection(db, 'categorias'))
      const padres = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(cat => cat.nivel === 0)

      setCategoriasPadre(padres)
    }

    fetchCategorias()
  }, [])

  const generarSlug = (texto) =>
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')

  const handleFileChange = (e) => {
    const archivo = e.target.files[0]
    setFile(archivo)
    setPreview(archivo ? URL.createObjectURL(archivo) : null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!file || !nombre) {
      toast.error('Completa todos los campos')
      return
    }

    try {
      const iconUrl = await uploadImageToCloudinary(file, "category")
      const slug = generarSlug(nombre)

      await setDoc(doc(db, 'categorias', slug), {
        nombre,
        slug,
        icono: iconUrl,
        parentId: parentId || null,
        descripcion,
        nivel: parentId ? 1 : 0,
        activo: true,
        createdAt: new Date()
      })

      toast.success('Categoría creada correctamente')
      navigate('/admin/categorias')
    } catch (error) {
      console.error(error)
      toast.error('Error al crear la categoría')
    }
  }

  return (
    <div className="h-dvh flex items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-[90%] bg-white dark:bg-gray-700 dark:text-white p-5 rounded">
        <h2 className="text-xl font-bold">Nueva Categoría</h2>

        <input
          type="text"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="p-2 bg-gray-300 dark:text-black"
          required
        />
        <input
          type="text"
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className="p-2 bg-gray-300  dark:text-black"
          required
        />
        <select
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          className="p-2 bg-gray-300  dark:text-black"
        >
          <option value="">Categoría principal</option>
          {categoriasPadre.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>

        <label className="border-2 border-dashed p-4 text-center cursor-pointer">
          <input type="file" hidden accept="image/*" onChange={handleFileChange} />
          Subir icono
          {preview && <img src={preview} className="w-20 h-20 mt-2 mx-auto" />}
        </label>

        <button type="submit" className="bg-blue-600 text-white p-2 rounded">
          Guardar Categoría
        </button>
      </form>
    </div>
  )
}

export default FromCategorias
