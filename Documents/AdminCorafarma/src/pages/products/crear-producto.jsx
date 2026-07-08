import {
    collection,
    doc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    where
} from 'firebase/firestore'
import React, { useEffect, useState } from 'react'
import uploadImageToCloudinary from '../../utils/uploadImages'
import { db } from '../../firebase/firebase-server'
import InputMoneda from '../../components/input-moneda'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import CategoriasMultiSelect from '../../components/CategoriasMultiSelect'
import InputDescuento from '../../components/input-descuento'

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

const FormProductos = () => {
    // 📌 Datos básicos
    const [nombre, setNombre] = useState('')
    const [precio, setPrecio] = useState('')
    const [biografia, setBiografia] = useState('')
    const [descripcioncorta, setDescripcionCorta] = useState('')
    const [mostrarEnSlider, setMostrarEnSlider] = useState(false)
    const [marcas, setMarcas] = useState([])
    const [marcaSeleccionada, setMarcaSeleccionada] = useState('')
    const [descuento, setDescuento] = useState(0)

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

    const navigate = useNavigate()
    const slug = generarSlug(nombre)

    const handleFileChange = (e) => {
        const archivo = e.target.files[0]
        setImg(archivo)

        if (archivo) {
            setPreview(URL.createObjectURL(archivo))
        } else {
            setPreview(null)
        }
    }
    useEffect(() => {
        const fetchMarcas = async () => {
            const marcasRef = collection(db, 'marcas')
            const snapshot = await getDocs(marcasRef)

            setMarcas(
                snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }))
            )
        }

        fetchMarcas()
    }, [])


    useEffect(() => {
        const fetchCategorias = async () => {
            const categoriaRef = collection(db, 'categorias')
            const snapshot = await getDocs(categoriaRef)

            setCategoriasDisponibles(
                snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data()
                }))
            )
        }

        fetchCategorias()
    }, [])

    const agregarValorOpcion = () => {
        setNuevaOpcion((prev) => ({
            ...prev,
            valores: [...prev.valores, '']
        }))
    }

    const eliminarValorOpcion = (index) => {
        setNuevaOpcion((prev) => ({
            ...prev,
            valores: prev.valores.filter((_, i) => i !== index)
        }))
    }

    const actualizarValorOpcion = (index, valor) => {
        setNuevaOpcion((prev) => ({
            ...prev,
            valores: prev.valores.map((v, i) =>
                i === index ? valor : v
            )
        }))
    }

    const guardarOpcion = () => {
        if (!nuevaOpcion.nombre.trim()) {
            toast.info('Por favor ingresa un nombre para la opción')
            return
        }

        const valoresValidos = nuevaOpcion.valores.filter(
            (v) => v.trim() !== ''
        )

        if (valoresValidos.length === 0) {
            toast.info('Por favor agrega al menos un valor para la opción')
            return
        }

        setOpciones((prev) => [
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
        setOpciones((prev) =>
            prev.filter((op) => op.id !== id)
        )
    }
    const marcaObj = marcas.find(m => m.id === marcaSeleccionada)

    const SubirDatos = async (e) => {
        e.preventDefault()

        if (
            !nombre ||
            !precio ||
            categoriaSeleccionada.categoriaIds.length === 0 ||
            !img || !marcaSeleccionada
        ) {
            toast.warning('Por favor completa todos los campos')
            return
        }

        try {
            const imageData = await uploadImageToCloudinary(img, "product")
            const id = nombre.toLowerCase().replace(/\s+/g, '-')

            const q = query(
                collection(db, 'productos'),
                where('nombre', '==', nombre)
            )

            const snap = await getDocs(q)

            if (!snap.empty) {
                toast.warning('Ya existe un producto con ese nombre')
                return
            }

            await setDoc(doc(db, 'productos', id), {
                nombre,
                descripcioncorta,
                biografia,
                categoriaIds: categoriaSeleccionada.categoriaIds,
                subcategoriaIds: categoriaSeleccionada.subcategoriaIds,
                marcaId: marcaSeleccionada,
                marcaNombre: marcaObj?.nombre || '',
                precio,
                descuento,
                imagen: imageData,
                rating: 0,
                opciones,
                mostrarEnSlider,
                slug,
                createdAt: serverTimestamp()
            });


            toast.success('Producto creado exitosamente')
            setNombre('')
            setPrecio(0)
            setImg(null)
            setPreview(null)
            setBiografia('')
            setDescripcionCorta('')
            setCategoriaSeleccionada({ categoriaIds: [], subcategoriaIds: [] })
            setMarcaSeleccionada('')
            setDescuento(0)
            setOpciones([])
        } catch (error) {
            toast.error(error)
            toast.error('Error al subir el producto vuelvelo a intentarlo')
        }
    }

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white min-h-screen">
            <form
                onSubmit={SubirDatos}
                className="flex flex-col gap-5 w-full md:w-[70%] bg-white dark:bg-gray-700 rounded-md justify-center p-5 text-black dark:text-white"
            >
                <h1 className="text-3xl font-bold text-center">
                    Subir producto
                </h1>

                <h1 className="font-bold">Nombre del producto:</h1>
                <input
                    type="text"
                    placeholder="Nombre del producto"
                    className="p-2 text-black bg-gray-300"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />

                <h1 className="font-bold">
                    Descripcion corta del producto:
                </h1>
                <textarea
                    type="text"
                    placeholder="Descripción corta del producto"
                    className="p-2 text-black bg-gray-300"
                    value={descripcioncorta}
                    onChange={(e) =>
                        setDescripcionCorta(e.target.value)
                    }
                    required
                />

                <h1 className="font-bold">
                    Descripcion del producto:
                </h1>
                <textarea
                    type="text"
                    placeholder="Descripción del producto"
                    className="p-2 text-black bg-gray-300"
                    value={biografia}
                    onChange={(e) => setBiografia(e.target.value)}
                    required
                />

                <CategoriasMultiSelect
                    categorias={categoriasDisponibles}
                    value={categoriaSeleccionada}
                    onChange={setCategoriaSeleccionada}
                />
                <h1 className="font-bold">Marca:</h1>

                <select
                    value={marcaSeleccionada}
                    onChange={(e) => setMarcaSeleccionada(e.target.value)}
                    className="p-2 bg-gray-300 text-black rounded"
                    required
                >
                    <option value="" className='text-black'>Selecciona una marca</option>

                    {marcas.map((marca) => (
                        <option key={marca.id} value={marca.id} className='text-black'>
                            {marca.nombre}
                        </option>
                    ))}
                </select>


                <h1 className="font-bold">Precio:</h1>
                <InputMoneda
                    value={precio}
                    onChange={(valorNumerico) =>
                        setPrecio(valorNumerico)
                    }
                />
                <InputDescuento
                    value={descuento}
                    onChange={(numero) => setDescuento(numero)}
                />

                <h1 className="font-bold">
                    Imagen del producto:
                </h1>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-400 rounded-lg p-6 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-500 transition">
                    <svg
                        className="w-10 h-10 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 16V4m0 0L3 8m4-4l4 4m5 8v4m0 0l4-4m-4 4l-4-4"
                        />
                    </svg>

                    <p className="mt-2 text-gray-600 dark:text-gray-300">
                        Arrastra tu archivo aquí o haz click para subir
                        <br />
                        (800x800px recomendado)
                    </p>

                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />

                    {preview && (
                        <img
                            src={preview}
                            alt="Preview"
                            className="mt-4 w-24 h-24 object-contain rounded shadow border border-gray-300 bg-white"
                        />
                    )}
                </label>

                <div className="border-2 border-gray-300 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-100">
                            Opciones del Producto(opcional)
                        </h3>

                        <button
                            type="button"
                            onClick={() => setMostrarFormOpcion(true)}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 m-4 py-2 rounded transition"
                        >
                            + Agregar Opción
                        </button>
                    </div>

                    <p className="text-sm text-gray-600 dark:text-gray-200 mb-4">
                        Agrega opciones como sabores, tamaños, colores,
                        etc. para que los usuarios puedan elegir.
                    </p>

                    {opciones.length > 0 && (
                        <div className="space-y-3 mb-4">
                            <h4 className="font-medium text-gray-700">
                                Opciones configuradas:
                            </h4>

                            {opciones.map((opcion) => (
                                <div
                                    key={opcion.id}
                                    className="bg-white dark:bg-gray-600 p-3 rounded border border-gray-200"
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <h5 className="font-medium text-gray-800">
                                                {opcion.nombre}
                                            </h5>

                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {opcion.valores.map((valor, index) => (
                                                    <span
                                                        key={index}
                                                        className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs"
                                                    >
                                                        {valor}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                eliminarOpcion(opcion.id)
                                            }
                                            className="text-red-600 hover:text-red-800 ml-2"
                                        >
                                            ✖
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {mostrarFormOpcion && (
                        <div className="bg-white dark:bg-gray-700 p-4 rounded border border-gray-300">
                            <h4 className="font-medium text-gray-700 dark:text-white mb-3">
                                Nueva Opción
                            </h4>

                            <input
                                type="text"
                                placeholder="Nombre de la opción (ej: Sabor, Tamaño, Color)"
                                className="w-full p-2 border border-gray-300 rounded mb-3 text-black dark:text-white"
                                value={nuevaOpcion.nombre}
                                onChange={(e) =>
                                    setNuevaOpcion((prev) => ({
                                        ...prev,
                                        nombre: e.target.value
                                    }))
                                }
                            />

                            <div className="space-y-2 mb-3">
                                <label className="block text-sm font-medium text-gray-700 dark:text-white">
                                    Valores disponibles:
                                </label>

                                {nuevaOpcion.valores.map((valor, index) => (
                                    <div key={index} className="flex gap-2">
                                        <input
                                            type="text"
                                            placeholder={`Valor ${index + 1} (ej: Fresa, Grande, Rojo)`}
                                            className="flex-1 p-2 border border-gray-300 rounded text-black dark:text-white"
                                            value={valor}
                                            onChange={(e) =>
                                                actualizarValorOpcion(
                                                    index,
                                                    e.target.value
                                                )
                                            }
                                        />

                                        {nuevaOpcion.valores.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    eliminarValorOpcion(index)
                                                }
                                                className="text-red-600 hover:text-red-800 px-2"
                                            >
                                                ✖
                                            </button>
                                        )}
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={agregarValorOpcion}
                                    className="text-blue-600 hover:text-blue-800 text-sm"
                                >
                                    + Agregar otro valor
                                </button>
                            </div>

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={guardarOpcion}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                                >
                                    Guardar Opción
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMostrarFormOpcion(false)
                                        setNuevaOpcion({
                                            nombre: '',
                                            valores: ['']
                                        })
                                    }}
                                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2">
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
                </div>

                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 transition p-2 rounded cursor-pointer"
                >
                    Guardar producto
                </button>
            </form>
        </div>
    )
}

export default FormProductos
