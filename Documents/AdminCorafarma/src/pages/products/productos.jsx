import { useEffect, useState } from "react";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase/firebase-server";
import { formatoCOP } from "../../utils/formato-cop";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import Navbar from "../../components/navbar";
import { InvalidateCacheButton } from "../../components/Invalidate-Cache";
import { ExportExcelButton } from "../../components/ExportExcelButton";
import { exportToExcel } from "../../utils/export-excel";

export default function TablaProductos() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] = useState("Todas");
    const [marcaSeleccionada, setMarcaSeleccionada] = useState("Todas");
    const [paginaActual, setPaginaActual] = useState(1);
    const productosPorPagina = 10;
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todas");

    // ✅ Cambiar destacado con switch (colocado correctamente antes del return)
    async function cambiarDestacado(id, nuevoValor) {
        const ref = doc(db, "productos", id);
        await updateDoc(ref, { mostrarEnSlider: nuevoValor });
    }

    // Obtener productos en tiempo real
    useEffect(() => {
        const q = query(collection(db, "productos"), orderBy("nombre"));
        const unsub = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setProductos(docs);
        });
        return () => unsub();
    }, []);

    // Obtener categorías en tiempo real
    useEffect(() => {
        const q = query(collection(db, "categorias"), orderBy("nombre"));
        const unsub = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setCategorias(docs);
        });
        return () => unsub();
    }, []);

    const categoriasUnicas = ["Todas", ...new Set(categorias.map(c => c.nombre || "sin categoria "))];
    const marcasUnicas = [
        "Todas",
        ...new Set(
            productos
                .map(p => p.marcaNombre)
                .filter(Boolean)
        )
    ];

    const subcategoriasUnicas = [
        "Todas",
        ...new Set(
            productos
                .filter(producto =>
                    categoriaSeleccionada === "Todas" ||
                    producto.categoriaIds?.includes(categoriaSeleccionada)
                )
                .flatMap(producto => producto.subcategoriaIds || [])
        )
    ];
    // Filtro por nombre o categoría
    const productosFiltrados = productos.filter((producto) => {

        const texto = searchTerm.toLowerCase();

        const coincideBusqueda =
            producto.nombre?.toLowerCase().includes(texto) ||
            producto.descripcioncorta?.toLowerCase().includes(texto) ||
            producto.biografia?.toLowerCase().includes(texto);

        const coincideCategoria =
            categoriaSeleccionada === "Todas" ||
            producto.categoriaIds?.includes(categoriaSeleccionada);

        const coincideSubcategoria =
            subcategoriaSeleccionada === "Todas" ||
            producto.subcategoriaIds?.includes(subcategoriaSeleccionada);

        const coincideMarca =
            marcaSeleccionada === "Todas" ||
            producto.marcaNombre === marcaSeleccionada;

        return (
            coincideBusqueda &&
            coincideCategoria &&
            coincideSubcategoria &&
            coincideMarca
        );

    });

    // Calcular productos por página
    const totalProductos = productosFiltrados.length
    const totalPaginas = Math.ceil(totalProductos / productosPorPagina)
    const indexOfLast = paginaActual * productosPorPagina
    const indexOfFirst = indexOfLast - productosPorPagina
    const productosPaginados = productosFiltrados.slice(indexOfFirst, indexOfLast)

    const exportarProductos = () => {
        exportToExcel({
            fileName: "productos",
            sheets: [
                {
                    name: "Productos",
                    data: productosFiltrados,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Nombre", value: "nombre" },
                        { header: "Categorias", value: (producto) => producto.categoriaIds?.join(" / ") || "Sin categoria" },
                        { header: "Marca", value: (producto) => producto.marcaNombre || "Sin Marca" },
                        { header: "Precio", value: (producto) => `$${formatoCOP(producto.precio)}` },
                        { header: "Descuento", value: (producto) => `${producto.descuento || 0}%` },
                        { header: "Destacado", value: (producto) => producto.mostrarEnSlider },
                        { header: "Imagen", value: (producto) => producto.imagen?.url || "" },
                    ],
                },
            ],
        });
    };

    // Eliminar productos
    const EliminarProducto = async (producto) => {
        const confirmacion = window.confirm("¿Estás seguro que deseas eliminar este producto?");
        if (!confirmacion) return;

        try {

            // 🔥 1️⃣ Eliminar imagen de Cloudinary
            if (producto.imagen.publicId) {
                await fetch("/api/delete-image", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        publicId: producto?.imagen?.publicId,
                    }),
                });
            }

            // 🔥 2️⃣ Eliminar documento en Firestore
            await deleteDoc(doc(db, "productos", producto.id));

            toast.success("Producto e imagen eliminados con éxito");

        } catch (error) {
            console.error("Error eliminando producto:", error);
            toast.error("Error al eliminar el producto");
        }
    };

    return (
        <div className="w-full mx-auto ">
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de Productos</h2>


                {/* Filtros */}
                <div className="bg-gray-400 dark:bg-gray-800 rounded-xl p-5 mb-5">
                    <h3 className="text-lg font-semibold mb-4">
                        Filtros y acciones
                    </h3>
                    <div className="mb-4">

                        <input
                            type="text"
                            placeholder="Buscar por nombre"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPaginaActual(1); // Reiniciar a página 1 al buscar
                            }}
                            className="w-full p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                        />
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-end w-full">
                        <div className="w-full md:w-[20%]">
                            <h2 className="font-bold">Categorias:</h2>
                            <select
                                value={categoriaSeleccionada}
                                onChange={(e) => {

                                    setCategoriaSeleccionada(e.target.value);

                                    setSubcategoriaSeleccionada("Todas");

                                    setPaginaActual(1);

                                }}
                                className="w-full  p-2 text-black bg-white border-2 border-gray-400 dark:bg-gray-700 dark:text-white rounded"
                            >
                                <option value="Todas">
                                    Todas las categorías
                                </option>

                                {categorias.map(cat => (

                                    <option
                                        key={cat.id}
                                        value={cat.id}
                                    >
                                        {cat.nombre}
                                    </option>

                                ))}
                            </select>
                        </div>
                        <div className="w-full md:w-[20%]">
                            <h2 className="font-bold">Subcategorias:</h2>
                            <select
                                value={subcategoriaSeleccionada}
                                onChange={(e) => {

                                    setSubcategoriaSeleccionada(e.target.value);

                                    setPaginaActual(1);

                                }}
                                className="w-full p-2 text-black bg-white border-2 border-gray-400 dark:bg-gray-700 dark:text-white rounded"
                            >

                                {subcategoriasUnicas.map(sub => (

                                    <option
                                        key={sub}
                                        value={sub}
                                    >
                                        {sub}
                                    </option>

                                ))}

                            </select>
                        </div>
                        <div className="w-full md:w-[20%]">
                            <h2 className="font-bold">Marcas:</h2>
                            <select
                                value={marcaSeleccionada}
                                onChange={(e) => {

                                    setMarcaSeleccionada(e.target.value);

                                    setPaginaActual(1);

                                }}
                                className="w-full p-2 text-black bg-white border-2 border-gray-400 dark:bg-gray-700 dark:text-white rounded"
                            >

                                {marcasUnicas.map(marca => (

                                    <option
                                        key={marca}
                                        value={marca}
                                    >
                                        {marca}
                                    </option>

                                ))}

                            </select>

                        </div>
                        <div className="w-full md:w-[20%]">
                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setCategoriaSeleccionada("Todas");
                                    setSubcategoriaSeleccionada("Todas");
                                    setMarcaSeleccionada("Todas");
                                    setPaginaActual(1);
                                }}
                                className="px-4 py-2 rounded-lg border border-gray-500 hover:bg-gray-500 transition"
                            >
                                Limpiar filtros
                            </button>
                        </div>
                    </div>
                    <div className="border-t border-gray-500 dark:border-gray-700 my-5"></div>
                    <div className="flex flex-wrap justify-end gap-3">
                        <Link to={`/admin/Crear-Producto`} className="w-full sm:w-auto">
                            <button className="bg-green-500 text-white font-bold px-4 py-2 rounded hover:bg-green-600 transition-colors cursor-pointer">
                                Subir Producto
                            </button>
                        </Link>
                        <InvalidateCacheButton label="Actualizar productos" collection="productos" />
                        <ExportExcelButton
                            onClick={exportarProductos}
                            disabled={productosFiltrados.length === 0}
                        />
                    </div>


                </div>

                {/* Tabla */}
                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow  flex flex-col">
                    <table className="min-w-full table-auto border-collapse">
                        <thead className="bg-gray-500 dark:bg-gray-900 border p-2">
                            <tr>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Imagen</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Nombre</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm ">Categorías</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm ">Marca</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Precio</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Descuento</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm ">Destacado</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                productosPaginados.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="text-center py-8 text-gray-500"
                                        >
                                            {searchTerm
                                                ? "No se encontraron productos."
                                                : "Aún no hay productos creados."}
                                        </td>
                                    </tr>
                                ) : (
                                    productosPaginados.map((producto) => (
                                        <tr key={producto.id} className="bg-white dark:bg-gray-800">
                                            <td className="p-2 border">
                                                {producto.imagen ? (
                                                    <img
                                                        src={producto.imagen?.url || "/placeholder.png"}
                                                        alt={producto.nombre}
                                                        className="h-17 w-full object-cover rounded"
                                                    />
                                                ) : (
                                                    <span>Sin imagen</span>
                                                )}
                                            </td>
                                            <td className="p-2 border">{producto.nombre}</td>
                                            <td className="p-2 border">
                                                {producto.categoriaIds?.join(" / ") || "Sin categoría"}
                                            </td>
                                            <td className="p-2 border">
                                                {producto.marcaNombre || "Sin Marca"}
                                            </td>
                                            <td className="p-2 border">${formatoCOP(producto.precio)}</td>
                                            <td className="p-2 border">{producto.descuento}%</td>
                                            <td className="p-2 border text-center ">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        cambiarDestacado(producto.id, !producto.mostrarEnSlider)
                                                    }
                                                    className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${producto.mostrarEnSlider
                                                        ? "bg-green-500"
                                                        : "bg-gray-300"
                                                        }`}
                                                >
                                                    <span
                                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${producto.mostrarEnSlider
                                                            ? "translate-x-6"
                                                            : "translate-x-1"
                                                            }`}
                                                    />
                                                </button>
                                            </td>
                                            <td className="p-2 border">
                                                <div className="flex flex-col md:flex-row items-center justify-around gap-2">
                                                    <Link to={`/admin/editar-producto/${producto.id}`}>
                                                        <button className="bg-blue-400 px-4 py-1 rounded cursor-pointer">
                                                            Editar
                                                        </button>
                                                    </Link>
                                                    <button
                                                        className="bg-red-600 text-white px-2 py-1 rounded cursor-pointer"
                                                        onClick={() => EliminarProducto(producto)}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )))}
                        </tbody>
                    </table>

                    {/* Paginación */}
                    <div className="flex items-center gap-2 justify-between">
                        <div className='m-4 p-2 gap-1 flex items-center'>
                            <button
                                onClick={() =>
                                    setPaginaActual((prev) => Math.max(prev - 1, 1))
                                }
                                disabled={paginaActual === 1}
                                className={`px-3 py-1 rounded ${paginaActual === 1
                                    ? "bg-gray-500 text-gray-600 cursor-not-allowed"
                                    : "bg-blue-500 text-white cursor-pointer"
                                    }`}
                            >
                                ←
                            </button>

                            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((pagina) => (
                                <button
                                    key={pagina}
                                    onClick={() => setPaginaActual(pagina)}
                                    className={`px-3 py-1 rounded cursor-pointer ${pagina === paginaActual
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-400"
                                        }`}
                                >
                                    {pagina}
                                </button>
                            ))}

                            <button
                                onClick={() =>
                                    setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))
                                }
                                disabled={paginaActual === totalPaginas}
                                className={`px-3 py-1 rounded  ${paginaActual === totalPaginas
                                    ? "bg-gray-500 text-gray-600 cursor-not-allowed"
                                    : "bg-blue-500 text-white cursor-pointer"
                                    }`}
                            >
                                →
                            </button>
                        </div>
                        <div className="p-2 gap-1 flex items-center">
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                                Mostrando <span className="font-semibold">{indexOfFirst + 1}</span> –
                                <span className="font-semibold">
                                    {Math.min(indexOfLast, totalProductos)}
                                </span> de <span className="font-semibold">{totalProductos}</span> productos
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
