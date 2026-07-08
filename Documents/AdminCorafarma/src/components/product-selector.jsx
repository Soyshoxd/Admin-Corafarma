"use client"

import { useState, useEffect } from "react"
import {
    collection,
    query,
    orderBy,
    limit,
    getDocs,
    startAfter,
    where
} from "firebase/firestore"
import { db } from "../firebase/firebase-server"

export default function ProductSelector({
    selectedProducts,
    setSelectedProducts
}) {

    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [lastDoc, setLastDoc] = useState(null)
    const [hasMore, setHasMore] = useState(true)
    const [category, setCategory] = useState("")
    const [categorias, setCategorias] = useState([])

    const PAGE_SIZE = 10

    // 🔥 Cargar categorías
    useEffect(() => {
        async function fetchCategorias() {
            const snap = await getDocs(collection(db, "categorias"))
            const data = snap.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }))
            setCategorias(data.filter(c => c.nivel === 0))
        }

        fetchCategorias()
    }, [])

    // 🔥 Cargar productos
    async function loadProducts(initial = false) {

        if (loading || (!hasMore && !initial)) return

        setLoading(true)
        console.log("Categoría seleccionada:", category)
        try {

            let baseQuery

            if (category) {
                baseQuery = query(
                    collection(db, "productos"),
                    where("categoriaIds", "array-contains", category),
                    orderBy("nombre"),
                    limit(PAGE_SIZE)
                )
            } else {
                baseQuery = query(
                    collection(db, "productos"),
                    orderBy("nombre"),
                    limit(PAGE_SIZE)
                )
            }

            // paginación
            if (!initial && lastDoc) {
                baseQuery = query(baseQuery, startAfter(lastDoc))
            }

            const snap = await getDocs(baseQuery)

            if (snap.empty) {
                setHasMore(false)
            } else {

                const newProducts = snap.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }))

                setProducts(prev =>
                    initial ? newProducts : [...prev, ...newProducts]
                )

                setLastDoc(snap.docs[snap.docs.length - 1])

                if (snap.docs.length < PAGE_SIZE) {
                    setHasMore(false)
                }
            }

        } catch (error) {
            console.error("Error cargando productos:", error)
        }

        setLoading(false)
    }

    // 🔥 Cuando cambia categoría
    useEffect(() => {
        setProducts([])
        setLastDoc(null)
        setHasMore(true)
        loadProducts(true)
    }, [category])

    function toggleProduct(id) {
        if (selectedProducts.includes(id)) {
            setSelectedProducts(selectedProducts.filter(p => p !== id))
        } else {
            setSelectedProducts([...selectedProducts, id])
        }
    }

    return (
        <div className="space-y-3">

            <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="border p-2 w-full"
            >
                <option value="">Todas las categorías</option>
                {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                    </option>
                ))}
            </select>

            <div className="h-160 overflow-y-auto border rounded">
                {products.map(product => (
                    <div
                        key={product.id}
                        className="flex justify-between items-center p-2 border-b"
                    >
                        <div>
                            <p className="font-medium">{product.nombre}</p>
                            <p className="text-sm text-gray-500">
                                ${product.precio}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => toggleProduct(product.id)}
                            className={`px-3 py-1 rounded ${selectedProducts.includes(product.id)
                                ? "bg-green-500 text-white"
                                : "bg-gray-200"
                                }`}
                        >
                            {selectedProducts.includes(product.id)
                                ? "Agregado"
                                : "Agregar"}
                        </button>
                    </div>
                ))}
            </div>

            {hasMore && (
                <button
                    type="button"
                    onClick={() => loadProducts()}
                    disabled={loading}
                    className="w-full bg-blue-500 text-white p-2 rounded"
                >
                    {loading ? "Cargando..." : "Cargar más"}
                </button>
            )}

            {selectedProducts.length > 0 && (
                <p className="text-sm">
                    {selectedProducts.length} productos seleccionados
                </p>
            )}
        </div>
    )
}