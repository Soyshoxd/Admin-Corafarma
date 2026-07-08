import React, { useEffect, useState } from 'react'
import { db } from '../../firebase/firebase-server';
import Navbar from '../../components/navbar';
import { Link } from 'react-router';
import { InvalidateCacheButton } from '../../components/Invalidate-Cache';
import { collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query } from 'firebase/firestore';
import { toast } from 'sonner';
import { ExportExcelButton } from '../../components/ExportExcelButton';
import { exportToExcel } from '../../utils/export-excel';


const Campanas = () => {
    const [campanas, setCamapana] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const campanaPorPagina = 10;
    const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("Todas");

    // Obtener campanas en tiempo real
    useEffect(() => {
        const obtenerCampanas = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "campaigns"));
                const data = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                setCamapana(data);
                console.log(data)

            } catch (error) {
                console.error("Errores Obteniendo datos: ", error)
            }
        }

        obtenerCampanas()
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

    // Filtro por nombre o categoría
    const campanasFiltrados = campanas.filter((campana) => {
        const coincideBusqueda =
            (campana.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
            (campana.categoriaIds?.join(" ") || "")
                .toLowerCase()
                .includes(searchTerm.toLowerCase());


        return coincideBusqueda;
    });

    // Calcular productos por página
    const totalCampanas = campanasFiltrados.length
    const totalPaginas = Math.ceil(totalCampanas / campanaPorPagina)
    const indexOfLast = paginaActual * campanaPorPagina
    const indexOfFirst = indexOfLast - campanaPorPagina
    const campanasPaginados = campanasFiltrados.slice(indexOfFirst, indexOfLast)
    console.log("Campañas traidas", campanas)

    const exportarCampanas = () => {
        exportToExcel({
            fileName: "campanas",
            sheets: [
                {
                    name: "Campanas",
                    data: campanasFiltrados,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Nombre", value: "name" },
                        { header: "Descuento", value: (campana) => `${campana.discount || 0}%` },
                        { header: "Estado", value: (campana) => campana.active ? "Activa" : "Inactiva" },
                        { header: "Inicio", value: "startDate" },
                        { header: "Fin", value: "endDate" },
                        { header: "Prioridad", value: "priority" },
                        { header: "Productos", value: (campana) => campana.productIds?.length || 0 },
                        { header: "Categorias", value: (campana) => campana.categoriaIds || [] },
                        { header: "Imagen", value: (campana) => campana.bannerImage || "" },
                    ],
                },
            ],
        });
    };


    const EliminarCampaña = async (campana) => {
        const confirmacion = window.confirm("¿Estás seguro que deseas eliminar esta campaña?");
        if (!confirmacion) return;

        try {

            // 🔥 1️⃣ Eliminar imagen de Cloudinary
            if (campana.imagenPublicId) {
                await fetch("/api/delete-image", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        publicId: campana.imagenPublicId,
                    }),
                });
            }

            // 🔥 2️⃣ Eliminar documento en Firestore
            await deleteDoc(doc(db, "campaigns", campana.id));

            toast.success("Campaña e imagen eliminados con éxito");

        } catch (error) {
            console.error("Error eliminando campaña:", error);
            toast.error("Error al eliminar la campaña");
        }
    };
    return (
        <div className="w-full mx-auto ">
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de campaña</h2>
                {/* Filtros */}
                <div className="w-full  flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between items-center bg-gray-400 dark:bg-gray-800 p-2 sm:p-4 rounded-lg mb-4">
                    <input
                        type="text"
                        placeholder="Buscar por nombre o categoría"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setPaginaActual(1); // Reiniciar a página 1 al buscar
                        }}
                        className="w-full sm:w-[30%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                    />
                    <div className=' w-full md:w-[60%] flex flex-col md:flex-row gap-3 items-center justify-end'>
                        <Link to={`/admin/crear-campaña`} className="w-full sm:w-auto">
                            <button className="bg-green-500 text-white font-bold w-full px-5 py-2 rounded hover:bg-green-600 transition-colors cursor-pointer">
                                Subir Campaña
                            </button>
                        </Link>
                        <InvalidateCacheButton label="Actualizar ofertas" collection="ofertas" />
                        <ExportExcelButton
                            onClick={exportarCampanas}
                            disabled={campanasFiltrados.length === 0}
                        />
                    </div>
                </div>

                {/* Tabla */}
                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow">
                    <table className="min-w-full table-auto border-collapse">
                        <thead className="bg-gray-500 dark:bg-gray-900 border p-2">
                            <tr className='text-white text-xs sm:text-sm'>
                                <th className="p-2 border">Imagen</th>
                                <th className="p-2 border">Nombre</th>
                                <th className="p-2 border">Descuento</th>
                                <th className="p-2 border">Estado</th>
                                <th className="p-2 border">Inicio</th>
                                <th className="p-2 border">Fin</th>
                                <th className="p-2 border">Prioridad</th>
                                <th className="p-2 border">Productos</th>
                                <th className="p-2 border">Acciones</th>
                            </tr>
                        </thead>

                        <tbody>
                            {
                                campanasPaginados.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="text-center py-8 text-gray-500"
                                        >
                                            {searchTerm
                                                ? "No se encontraron campañas."
                                                : "Aún no hay campañas creados."}
                                        </td>
                                    </tr>
                                ) : (
                                    campanasPaginados.map((campana) => (
                                        <tr key={campana.id} className="bg-white dark:bg-gray-800">

                                            {/* Imagen */}
                                            <td className="p-2 border h-40">
                                                {campana.bannerImage ? (
                                                    <img
                                                        src={campana.bannerImage}
                                                        alt={campana.name}
                                                        className="w-full h-full object-fill rounded"
                                                    />
                                                ) : (
                                                    "Sin imagen"
                                                )}
                                            </td>

                                            {/* Nombre */}
                                            <td className="p-2 border font-semibold">
                                                {campana.name}
                                            </td>

                                            {/* Descuento */}
                                            <td className="p-2 border text-center">
                                                {campana.discount}%
                                            </td>

                                            {/* Activa */}
                                            <td className="p-2 border text-center">
                                                {campana.active ? (
                                                    <span className="text-green-600 font-bold">Activa</span>
                                                ) : (
                                                    <span className="text-red-600 font-bold">Inactiva</span>
                                                )}
                                            </td>

                                            {/* Fecha inicio */}
                                            <td className="p-2 border text-sm">
                                                {campana.startDate?.toDate().toLocaleDateString()}
                                            </td>

                                            {/* Fecha fin */}
                                            <td className="p-2 border text-sm">
                                                {campana.endDate?.toDate().toLocaleDateString()}
                                            </td>

                                            {/* Prioridad */}
                                            <td className="p-2 border text-center">
                                                {campana.priority}
                                            </td>

                                            {/* Productos */}
                                            <td className="p-2 border text-center">
                                                {campana.productIds?.length || 0}
                                            </td>

                                            {/* Acciones */}
                                            <td className="p-2 border">
                                                <div className="flex gap-2">
                                                    <Link to={`/admin/editar-campana/${campana.id}`}>
                                                        <button className="bg-blue-500 text-white px-3 py-1 rounded"
                                                        >
                                                            Editar
                                                        </button>
                                                    </Link>
                                                    <button onClick={() => EliminarCampaña(campana)} className="bg-red-600 text-white px-3 py-1 rounded">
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
                                    {Math.min(indexOfLast, totalCampanas)}
                                </span> de <span className="font-semibold">{totalCampanas}</span> Campañas
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Campanas
