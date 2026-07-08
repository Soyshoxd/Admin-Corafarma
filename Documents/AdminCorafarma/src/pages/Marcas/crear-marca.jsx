'use client'

import { doc, setDoc, collection, getDocs } from 'firebase/firestore'
import uploadImageToCloudinary from '../../utils/uploadImages'
import { useState, useEffect } from 'react'
import { db } from '../../firebase/firebase-server'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'


const CrearMarca = () => {
    const [nombre, setNombre] = useState('')
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [mostrarEnSlider, setMostrarEnSlider] = useState(false)

    const navigate = useNavigate()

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
            const iconUrl = await uploadImageToCloudinary(file, "logo")
            const slug = generarSlug(nombre)

            await setDoc(doc(db, 'marcas', slug), {
                nombre,
                slug,
                icono: {
                    url: iconUrl.url,
                    publicId: iconUrl.publicId
                },
                mostrarEnSlider,
                createdAt: new Date()
            })

            toast.success('Marca creada correctamente')
            navigate('/admin/marcas')
        } catch (error) {
            console.error(error)
            toast.error('Error al crear la marca')
        }
    }

    return (
        <div className="h-dvh flex items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-[90%] bg-white dark:bg-gray-700 dark:text-white p-5 rounded">
                <h2 className="text-xl font-bold">Nueva Marca</h2>

                <input
                    type="text"
                    placeholder="Nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="p-2 bg-gray-300 dark:text-black"
                    required
                />
                <label className="border-2 border-dashed p-4 text-center cursor-pointer">
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                    Subir icono
                    (300x200px recomendado)
                    {preview && <img src={preview} className="w-20 h-20 mt-2 mx-auto" />}
                </label>
                <label
                    htmlFor="mostrarEnSlider"
                    className="font-medium"
                >
                    ¿Destacar en el slider?
                </label>
                <button
                    type="button"
                    onClick={() =>
                        setMostrarEnSlider(!mostrarEnSlider)
                    }
                    className={`cursor-pointer relative inline-flex h-6 max-w-11 md:w-18 items-center rounded-full transition-colors ${mostrarEnSlider
                        ? 'bg-green-500'
                        : 'bg-gray-400'
                        }`}
                >
                    <span
                        className={`cursor-pointer inline-block h-4 w-4 transform rounded-full bg-gray-800 transition-transform ${mostrarEnSlider
                            ? 'translate-x-6'
                            : 'translate-x-1'
                            }`}
                    />
                </button>
                <button type="submit" className="bg-blue-600 text-white p-2 rounded">
                    Guardar Marca
                </button>
            </form>
        </div>
    )
}

export default CrearMarca
