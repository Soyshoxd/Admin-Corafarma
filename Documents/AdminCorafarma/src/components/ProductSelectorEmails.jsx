import { useEffect, useMemo, useState } from "react"
import { collection, getDocs, query, orderBy, where } from "firebase/firestore"
import { db } from "../firebase/firebase-server"
import { formatoCOP } from "../utils/formato-cop"

export default function ProductSelectorEmails({ selectedIds = [], onChange,onSelectedProductsChange }) {
    const [categorias, setCategorias] = useState([])
    const [loadingCategorias, setLoadingCategorias] = useState(true)
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("")
    const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] = useState("Todas")
    const [searchTerm, setSearchTerm] = useState("")


    // Cache en memoria: { [categoriaId]: productos[] }
    const [productosPorCategoria, setProductosPorCategoria] = useState({})
    const [loadingProductos, setLoadingProductos] = useState(false)

    // Cache para productos ya seleccionados (para mostrarlos en los chips
    // aunque el usuario no haya entrado a esa categoría en esta sesión)
    const [productosSeleccionadosCache, setProductosSeleccionadosCache] = useState({})


    // 1️⃣ Solo cargamos categorías al montar (colección pequeña, 1 sola lectura)
    useEffect(() => {
        let activo = true
        getDocs(query(collection(db, "categorias"), orderBy("nombre"))).then((snap) => {
            if (!activo) return
            setCategorias(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
            setLoadingCategorias(false)
        })
        return () => { activo = false }
    }, [])

    // 2️⃣ Solo cuando el usuario elige una categoría, pedimos ESOS productos
    useEffect(() => {
        if (!categoriaSeleccionada) return
        if (productosPorCategoria[categoriaSeleccionada]) return // ya está en caché, no repetir lectura

        let activo = true
        setLoadingProductos(true)
        const q = query(
            collection(db, "productos"),
            where("categoriaIds", "array-contains", categoriaSeleccionada),
            orderBy("nombre")
        )
        getDocs(q).then((snap) => {
            if (!activo) return
            const productos = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
            setProductosPorCategoria((prev) => ({ ...prev, [categoriaSeleccionada]: productos }))
            setLoadingProductos(false)
        })
        return () => { activo = false }
    }, [categoriaSeleccionada]) // eslint-disable-line react-hooks/exhaustive-deps

    const productosDeCategoria = productosPorCategoria[categoriaSeleccionada] || []

    const subcategoriasUnicas = useMemo(() => (
        ["Todas", ...new Set(productosDeCategoria.flatMap((p) => p.subcategoriaIds || []))]
    ), [productosDeCategoria])

    const productosFiltrados = useMemo(() => {
        const texto = searchTerm.toLowerCase()
        return productosDeCategoria.filter((p) => {
            const coincideBusqueda = !texto || p.nombre?.toLowerCase().includes(texto)
            const coincideSubcategoria = subcategoriaSeleccionada === "Todas" || p.subcategoriaIds?.includes(subcategoriaSeleccionada)
            return coincideBusqueda && coincideSubcategoria
        })
    }, [productosDeCategoria, searchTerm, subcategoriaSeleccionada])

    function toggleProducto(producto) {
        const yaSeleccionado = selectedIds.includes(producto.id)
        if (yaSeleccionado) {
            onChange(selectedIds.filter((id) => id !== producto.id))
        } else {
            onChange([...selectedIds, producto.id])
            // guardamos sus datos para poder mostrarlo como chip aunque
            // luego el usuario cambie de categoría
            setProductosSeleccionadosCache((prev) => ({ ...prev, [producto.id]: producto }))
        }
    }

    // Para los chips: primero busca en la categoría actual, si no, en la caché de selección
    const productosSeleccionados = selectedIds.map(
        (id) => productosDeCategoria.find((p) => p.id === id) || productosSeleccionadosCache[id]
    ).filter(Boolean)
    useEffect(() => {
        onSelectedProductsChange?.(productosSeleccionados)
    }, [productosSeleccionados.map((p) => p.id).join(",")]) // eslint-disable-line react-hooks/exhaustive-deps


    function quitarProducto(id) {
        onChange(selectedIds.filter((pid) => pid !== id))
    }

    return (
        <div className="mt-3">
            {productosSeleccionados.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2">
                    {productosSeleccionados.map((p) => (
                        <span
                            key={p.id}
                            className="flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 py-1 pl-2 pr-1 text-xs text-teal-800"
                        >
                            {p.imagen?.url && (
                                <img src={p.imagen.url} alt={p.nombre} className="h-5 w-5 rounded-full object-cover" />
                            )}
                            {p.nombre}
                            <button
                                type="button"
                                onClick={() => quitarProducto(p.id)}
                                className="ml-1 rounded-full px-1 text-teal-600 hover:bg-teal-200"
                            >
                                ✕
                            </button>
                        </span>
                    ))}
                </div>
            )}

            {loadingCategorias ? (
                <p className="text-sm text-slate-500">Cargando categorías…</p>
            ) : (
                <div className="mb-3 grid gap-3 sm:grid-cols-3">
                    <select
                        value={categoriaSeleccionada}
                        onChange={(e) => {
                            setCategoriaSeleccionada(e.target.value)
                            setSubcategoriaSeleccionada("Todas")
                            setSearchTerm("")
                        }}
                        className="rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900"
                    >
                        <option value="">Elige una categoría…</option>
                        {categorias.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                        ))}
                    </select>

                    {categoriaSeleccionada && (
                        <>
                            <select
                                value={subcategoriaSeleccionada}
                                onChange={(e) => setSubcategoriaSeleccionada(e.target.value)}
                                className="rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900"
                            >
                                {subcategoriasUnicas.map((sub) => (
                                    <option key={sub} value={sub}>{sub}</option>
                                ))}
                            </select>
                            <input
                                type="text"
                                placeholder="Buscar en esta categoría…"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900"
                            />
                        </>
                    )}
                </div>
            )}

            {!categoriaSeleccionada ? (
                <p className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                    Elige una categoría para ver sus productos.
                </p>
            ) : loadingProductos ? (
                <p className="text-sm text-slate-500">Cargando productos…</p>
            ) : productosFiltrados.length === 0 ? (
                <p className="rounded-lg border border-slate-200 p-4 text-center text-sm text-slate-500">
                    No se encontraron productos en esta categoría.
                </p>
            ) : (
                <div className="grid max-h-72 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-2">
                    {productosFiltrados.map((p) => {
                        const seleccionado = selectedIds.includes(p.id)
                        return (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => toggleProducto(p)}
                                className={`flex items-center gap-3 rounded-lg border-2 p-2 text-left transition ${seleccionado ? "border-teal-600 bg-teal-50" : "border-slate-200 hover:border-slate-400"
                                    }`}
                            >
                                {p.imagen?.url ? (
                                    <img src={p.imagen.url} alt={p.nombre} className="h-12 w-12 rounded object-cover" />
                                ) : (
                                    <div className="h-12 w-12 rounded bg-slate-100" />
                                )}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">{p.nombre}</p>
                                    <p className="text-xs text-slate-500">
                                        ${formatoCOP(p.precio)}
                                        {p.descuento > 0 && <span className="ml-1 text-teal-600">-{p.descuento}%</span>}
                                    </p>
                                </div>
                                <span
                                    className={`h-5 w-5 flex-shrink-0 rounded-full border-2 ${seleccionado ? "border-teal-600 bg-teal-600" : "border-slate-300"
                                        }`}
                                />
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}