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

export default function TablaMarcas() {
    const [marcas, setMarcas] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const marcasPorPagina = 10;


    // ✅ Cambiar destacado con switch (colocado correctamente antes del return)
    async function cambiarDestacado(id, nuevoValor) {
        const ref = doc(db, "marcas", id);
        await updateDoc(ref, { mostrarEnSlider: nuevoValor });
    }

    // Obtener marcas en tiempo real
    useEffect(() => {
        const q = query(collection(db, "marcas"), orderBy("nombre"));
        const unsub = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setMarcas(docs);
        });
        return () => unsub();
    }, []);

    // Filtro por nombre o categoría
    const marcasFiltradas = marcas.filter((marca) => {
        const coincideBusqueda =
            marca.nombre.toLowerCase().includes(searchTerm.toLowerCase())

        return coincideBusqueda;
    });

    // Calcular productos por página
    const totalMarcas = marcasFiltradas.length
    const totalPaginas = Math.ceil(totalMarcas / marcasPorPagina)
    const indexOfLast = paginaActual * marcasPorPagina
    const indexOfFirst = indexOfLast - marcasPorPagina
    const marcasPaginadas = marcasFiltradas.slice(indexOfFirst, indexOfLast)

    const exportarMarcas = () => {
        exportToExcel({
            fileName: "marcas",
            sheets: [
                {
                    name: "Marcas",
                    data: marcasFiltradas,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Nombre", value: "nombre" },
                        { header: "Destacado", value: (marca) => marca.mostrarEnSlider },
                        { header: "Imagen", value: (marca) => marca.icono?.url ?? marca.url ?? "" },
                    ],
                },
            ],
        });
    };

    // Eliminar productos
    const EliminarMarca = async (marca) => {
        const confirmacion = window.confirm("¿Estás seguro que deseas eliminar esta marca?");
        if (!confirmacion) return;
        if (marca.icono.publicId) {
            await fetch("/api/delete-image", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    publicId: marca.icono.publicId,
                }),
            });
        }

        try {
            await deleteDoc(doc(db, "marcas", marca.id));
            toast.success("Marca eliminada con éxito");
        } catch (error) {
            console.error("Error eliminando marca:", error);
            toast.error("Error al eliminar la marca");
        }
    };

    return (
        <div className="w-full mx-auto ">
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de Marcas</h2>


                {/* Filtros */}
                <div className="w-full flex flex-col sm:flex-row gap-4 sm:gap-2 justify-between items-center bg-gray-400 dark:bg-gray-800 p-2 sm:p-4 rounded-lg mb-4">
                    <div className="w-[80%]">
                        <input
                            type="text"
                            placeholder="Buscar por nombre"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPaginaActual(1); // Reiniciar a página 1 al buscar
                            }}
                            className="w-[80%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                        />
                    </div>
                    <div className="flex flex-row gap-3 w-full items-center justify-end">
                        <Link to={`/admin/Crear-Marca`} className="w-full sm:w-auto">
                            <button className="bg-green-500 text-white font-bold w-full px-5 py-2 rounded hover:bg-yellow-600 transition-colors cursor-pointer">
                                Subir Marca
                            </button>
                        </Link>
                        <InvalidateCacheButton label="Actualizar Marcas" collection="marcas" />
                        <ExportExcelButton
                            onClick={exportarMarcas}
                            disabled={marcasFiltradas.length === 0}
                        />
                    </div>
                </div>

                {/* Tabla */}
                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col justify-between">
                    <table className="min-w-full table-auto border-collapse">
                        <thead className="bg-gray-500 dark:bg-gray-900 border p-2">
                            <tr>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Imagen</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Nombre</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm ">Destacado</th>
                                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                marcasPaginadas.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="text-center py-8 text-gray-500"
                                        >
                                            {searchTerm
                                                ? "No se encontraron marcas."
                                                : "Aún no hay categorias marcas."}
                                        </td>
                                    </tr>
                                ):(
                            marcasPaginadas.map((marca) => (
                            <tr key={marca.id} className="bg-white dark:bg-gray-800">
                                <td className="p-2 border">
                                    {marca.icono?.url ?? marca.url ? (
                                        <img
                                            src={marca.icono?.url ?? marca.url}
                                            alt={marca.nombre}
                                            className="h-17 w-full object-cover rounded"
                                        />
                                    ) : (
                                        <span>Sin imagen</span>
                                    )}
                                </td>
                                <td className="p-2 border">{marca.nombre}</td>
                                <td className="p-2 border text-center ">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            cambiarDestacado(marca.id, !marca.mostrarEnSlider)
                                        }
                                        className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${marca.mostrarEnSlider
                                            ? "bg-green-500"
                                            : "bg-gray-300"
                                            }`}
                                    >
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${marca.mostrarEnSlider
                                                ? "translate-x-6"
                                                : "translate-x-1"
                                                }`}
                                        />
                                    </button>
                                </td>
                                <td className="p-2 border">
                                    <div className="flex flex-col md:flex-row items-center justify-around gap-2">
                                        <Link to={`/admin/editar-marca/${marca.id}`}>
                                            <button className="bg-blue-400 px-4 py-1 rounded cursor-pointer">
                                                Editar
                                            </button>
                                        </Link>
                                        <button
                                            className="bg-red-600 text-white px-2 py-1 rounded cursor-pointer"
                                            onClick={() => EliminarMarca(marca)}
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
                                    {Math.min(indexOfLast, totalMarcas)}
                                </span> de <span className="font-semibold">{totalMarcas}</span> marcas
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
