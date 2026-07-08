import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import uploadImageToCloudinary from '../../utils/uploadImages'
import { db } from '../../firebase/firebase-server'
import InputMoneda from '../../components/input-moneda'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import CategoriasCombobox from '../../components/Combobox'
import CategoriasMultiSelect from '../../components/CategoriasMultiSelect'

function generarSlug(texto) {
    return texto
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '')
}

const x = () => {
    const navigate = useNavigate()

    // 📌 Datos básicos
    const [nombre, setNombre] = useState('')
    const [precio, setPrecio] = useState('')
    const [biografia, setBiografia] = useState('')
    const [descripcioncorta, setDescripcionCorta] = useState('')
    const [mostrarEnSlider, setMostrarEnSlider] = useState(false)

    // 📌 Categorías (MULTI)
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState({
        categoriaIds: [],
        subcategoriaIds: []
    })

    const [categoriasDisponibles, setCategoriasDisponibles] = useState([])

    // 📌 Imagen
    const [img, setImg] = useState(null)
    const [preview, setPreview] = useState(null)

    // 📌 Opciones personalizables
    const [opciones, setOpciones] = useState([])
    const [nuevaOpcion, setNuevaOpcion] = useState({ nombre: '', valores: [''] })
    const [mostrarFormOpcion, setMostrarFormOpcion] = useState(false)

    const slug = generarSlug(nombre)


    // 🖼️ Imagen
    const handleFileChange = (e) => {
        const archivo = e.target.files[0]
        setImg(archivo)
        setPreview(archivo ? URL.createObjectURL(archivo) : null)
    }

    // 📦 Cargar categorías
    useEffect(() => {
        const fetchCategorias = async () => {
            const snapshot = await getDocs(collection(db, 'categorias'))
            setCategoriasDisponibles(snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })))
        }
        fetchCategorias()
    }, [])

    // 🔧 Opciones
    const agregarValorOpcion = () => {
        setNuevaOpcion(prev => ({
            ...prev,
            valores: [...prev.valores, '']
        }))
    }

    const eliminarValorOpcion = (index) => {
        setNuevaOpcion(prev => ({
            ...prev,
            valores: prev.valores.filter((_, i) => i !== index)
        }))
    }

    const actualizarValorOpcion = (index, valor) => {
        setNuevaOpcion(prev => ({
            ...prev,
            valores: prev.valores.map((v, i) => i === index ? valor : v)
        }))
    }

    const guardarOpcion = () => {
        if (!nuevaOpcion.nombre.trim()) {
            toast.info('Ingresa un nombre para la opción')
            return
        }

        const valoresValidos = nuevaOpcion.valores.filter(v => v.trim() !== '')
        if (valoresValidos.length === 0) {
            toast.info('Agrega al menos un valor')
            return
        }

        setOpciones(prev => [
            ...prev,
            {
                id: Date.now(),
                nombre: nuevaOpcion.nombre.trim(),
                valores: valoresValidos
            }
        ])

        setNuevaOpcion({ nombre: '', valores: [''] })
        setMostrarFormOpcion(false)
    }

    const eliminarOpcion = (id) => {
        setOpciones(prev => prev.filter(op => op.id !== id))
    }

    // 🚀 SUBIR PRODUCTO
    const SubirDatos = async (e) => {
        e.preventDefault()

        if (
            !nombre ||
            !precio ||
            categoriaSeleccionada.categoriaIds.length === 0 ||
            !img
        ) {
            toast.warning('Completa todos los campos obligatorios')
            return
        }

        try {
            const imgproductsUrl = await uploadImageToCloudinary(img)
            const id = slug

            // evitar duplicados
            const q = query(collection(db, 'productos'), where('slug', '==', slug))
            const snap = await getDocs(q)

            if (!snap.empty) {
                toast.warning('Ya existe un producto con ese nombre')
                return
            }

            await setDoc(doc(db, 'productos', id), {
                nombre,
                slug,
                precio,
                biografia,
                descripcioncorta,

                categoryIds: categoriaSeleccionada.categoriaIds,
                subcategoryIds: categoriaSeleccionada.subcategoriaIds,

                imagen: imgproductsUrl,
                opciones,
                rating: 0,
                mostrarEnSlider,
                createdAt: serverTimestamp()
            })

            toast.success('Producto creado exitosamente')
            navigate('/admin/productos')
        } catch (error) {
            console.error(error)
            toast.error('Error al subir el producto')
        }
    }

    return (
        <div className="flex justify-center p-4 text-black dark:text-white bg-gray-200 dark:bg-gray-900 min-h-screen">
            <form
                onSubmit={SubirDatos}
                className="flex flex-col gap-5 w-full md:w-[70%] bg-white dark:bg-gray-700 p-5 rounded"
            >
                <h1 className="text-3xl font-bold text-center">Subir producto</h1>

                <input
                    className="p-2 bg-gray-300 text-black"
                    placeholder="Nombre del producto"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                />

                <textarea
                    className="p-2 bg-gray-300 text-black"
                    placeholder="Descripción corta"
                    value={descripcioncorta}
                    onChange={(e) => setDescripcionCorta(e.target.value)}
                />

                <textarea
                    className="p-2 bg-gray-300 text-black"
                    placeholder="Descripción completa"
                    value={biografia}
                    onChange={(e) => setBiografia(e.target.value)}
                />

                {/* 🔥 MULTI CATEGORÍAS */}
                <CategoriasMultiSelect
                    categorias={categoriasDisponibles}
                    value={categoriaSeleccionada}
                    onChange={setCategoriaSeleccionada}
                />


                <InputMoneda value={precio} onChange={setPrecio} />

                {/* Imagen */}
                <input type="file" accept="image/*" onChange={handleFileChange} />
                {preview && <img src={preview} className="w-24 mt-2" />}

                {/* Opciones */}
                <div>
                    <button type="button" onClick={() => setMostrarFormOpcion(true)}>
                        + Agregar opción
                    </button>

                    {opciones.map(op => (
                        <div key={op.id}>
                            <b>{op.nombre}:</b> {op.valores.join(', ')}
                            <button onClick={() => eliminarOpcion(op.id)}>✖</button>
                        </div>
                    ))}
                </div>

                {/* Slider */}
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={mostrarEnSlider}
                        onChange={() => setMostrarEnSlider(!mostrarEnSlider)}
                    />
                    Mostrar en slider
                </label>

                <button type="submit" className="bg-blue-600 text-white p-2 rounded">
                    Guardar producto
                </button>
            </form>
        </div>
    )
}

export default x
