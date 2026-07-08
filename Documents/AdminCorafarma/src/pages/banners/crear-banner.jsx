import React, { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import uploadImageToCloudinary from '../../utils/uploadImages'
import { addDoc, collection, doc, setDoc } from 'firebase/firestore'
import { db } from '../../firebase/firebase-server'

const CrearBanner = () => {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [url, setUrl] = useState("")
    const navigate = useNavigate()


    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!file) {
            toast.error('Completa todos los campos')
            return
        }

        try {
            const iconUrl = await uploadImageToCloudinary(file, "banner")

            await addDoc(collection(db, 'sliders'), {
                url: iconUrl.url,
                imagenPublicId: iconUrl.publicId,
                createdAt: new Date(),
                urlDestino: url,
            })

            toast.success('Banner creada correctamente')
            navigate('/admin/banners')
        } catch (error) {
            console.error(error)
            toast.error('Error al crear el banner')
        }
    }
    const handleFileChange = (e) => {
        const archivo = e.target.files[0]
        setFile(archivo)
        setPreview(archivo ? URL.createObjectURL(archivo) : null)
    }
    return (
        <div className="h-dvh flex items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-[90%] bg-white dark:bg-gray-700 dark:text-white p-5 rounded">
                <h2 className="text-xl font-bold">Nueva Banner</h2>
                <label className="border-2 border-dashed p-4 text-center cursor-pointer">
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                    Subir imagen (1920 x 720px)
                    {preview && <img src={preview} className="w-80 h-40 mt-2 mx-auto" />}
                </label>
                <input
                    type="text"
                    placeholder="URL a donde redirige el banner"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="border p-2 rounded"
                />

                <button type="submit" className="bg-blue-600 text-white p-2 rounded">
                    Guardar Banner
                </button>
            </form>
        </div>
    )
}

export default CrearBanner