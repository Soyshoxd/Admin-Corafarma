import { useEffect, useState } from "react";
import {
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
} from "firebase/firestore";
import { db } from "../../firebase/firebase-server";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import Navbar from "../../components/navbar";
import { InvalidateCacheButton } from "../../components/Invalidate-Cache";
import { ExportExcelButton } from "../../components/ExportExcelButton";
import { exportToExcel } from "../../utils/export-excel";

export default function TablaCategorias() {
    const [categorias, setCategorias] = useState([])
    const [searchTerm, setSearchTerm] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const categoriasPorPagina = 10;

    // Obtener categorias en tiempo real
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

    // Filtro por nombre o categoría
    const categoriasFiltrados = categorias.filter((categoria) => {
        const coincideBusqueda = (categoria.nombre || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        return coincideBusqueda;
    });

    // Calcular categorias por página
    const totalPaginas = Math.ceil(categoriasFiltrados.length / categoriasPorPagina);
    const totalCategorias = categoriasFiltrados.length
    const indexInicial = (paginaActual - 1) * categoriasPorPagina;
    const indexOfLast = paginaActual * categoriasPorPagina
    const indexOfFirst = indexOfLast - categoriasPorPagina
    const categoriasPagina = categoriasFiltrados.slice(indexInicial, indexInicial + categoriasPorPagina);

    const exportarCategorias = () => {
        exportToExcel({
            fileName: "categorias",
            sheets: [
                {
                    name: "Categorias",
                    data: categoriasFiltrados,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Nombre", value: "nombre" },
                        { header: "Icono", value: (categoria) => categoria.icono?.url ?? categoria.icono ?? "" },
                    ],
                },
            ],
        });
    };

    //Eliminar Categoria
    const EliminarCategoria = async (categoria) => {
        const confirmacion = window.confirm("Estas seguro que deseas eliminar esta categoria?");
        if (!confirmacion) return;

        try {

            if (categoria.icono?.publicId) {
                await fetch("/api/delete-image", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        publicId: categoria.icono.publicId,
                    }),
                });
            }

            await deleteDoc(doc(db, "categorias", categoria.id));

            toast.success("Categoria eliminada con éxito");

        } catch (error) {
            console.error(error);
            toast.error("Error al eliminar la categoria");
        }
    };
    return (
        <div>
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de categorias</h2>
                {/* Filtro */}
                <div className="flex items-center  flex-col">
                    <div className="w-full flex flex-col md:flex-row justify-between p-3 gap-2 items-center">
                        <div className="w-[30%]">
                            <input
                                type="text"
                                placeholder="Buscar por nombre o categoría"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setPaginaActual(1); // Reiniciar a página 1 al buscar
                                }}
                                className="w-full p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                            />
                        </div>
                        <div className="w-[55%] flex flex-col md:flex-row gap-2 justify-end">
                            {/*Btn crear categorias */}
                            <Link to={`/admin/Crear-Categorias`}>
                                <button className="cursor-pointer bg-green-500 text-white font-bold px-5 py-2 rounded">Subir categoria</button>
                            </Link>
                            <InvalidateCacheButton label="Actualizar" collection="categorias" />
                            <ExportExcelButton
                                onClick={exportarCategorias}
                                disabled={categoriasFiltrados.length === 0}
                            />
                        </div>
                    </div>
                    {/* Tabla */}

                    <table className="w-full border-collapse">
                        <thead className="bg-gray-500 dark:bg-gray-900 text-black dark:text-white">
                            <tr>
                                <th className="p-2 border">Icono</th>
                                <th className="p-2 border">Nombre</th>
                                <th className="p-2 border">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                categoriasPagina.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="text-center py-8 text-gray-500"
                                        >
                                            {searchTerm
                                                ? "No se encontraron categorias."
                                                : "Aún no hay categorias creadas."}
                                        </td>
                                    </tr>
                                ) : (
                                    categoriasPagina.map((categoria) => (

                                        <tr key={categoria.id} className="bg-white dark:bg-gray-800 text-black dark:text-white">
                                            <td className="p-2 border bg-white dark:bg-gray-800 flex justify-center items-center">
                                                {categoria.icono?.url ?? categoria.icono ? (
                                                    <img src={categoria.icono?.url ?? categoria.icono} alt={categoria.nombre} className="h-20 w-20 object-cover object-center rounded" />
                                                ) : (
                                                    <span>Sin imagen</span>
                                                )}
                                            </td>
                                            <td className="p-2 border">{categoria.nombre}</td>
                                            <td className="p-2 border ">
                                                <div className="flex flex-col gap-4 md:flex-row">
                                                    <Link to={`/admin/editar-categoria/${encodeURIComponent(categoria.id)}`}>
                                                        <button className="bg-blue-400 px-2 py-1 rounded mr-2 cursor-pointer">Editar</button>
                                                    </Link>
                                                    <button className="bg-red-600 text-white px-2 py-1 rounded cursor-pointer" onClick={() => EliminarCategoria(categoria)}>Eliminar</button>
                                                </div>
                                            </td>
                                        </tr>
                                    )))}
                        </tbody>
                    </table>

                    {/* Paginación con botones flecha */}
                    <div className="flex items-center gap-2 justify-between w-full">
                        <div className='m-4 p-2 gap-1 flex items-center'>
                            <button
                                onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 1))}
                                disabled={paginaActual === 1}
                                className={`cursor-pointer px-3 py-1 rounded ${paginaActual === 1 ? "bg-gray-500 text-white cursor-not-allowed" : "bg-blue-500 text-white"
                                    }`}
                            >
                                ←
                            </button>

                            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((pagina) => (
                                <button
                                    key={pagina}
                                    onClick={() => setPaginaActual(pagina)}
                                    className={`cursor-pointer px-3 py-1 rounded ${pagina === paginaActual ? "bg-blue-600 text-white" : "bg-gray-400"
                                        }`}
                                >
                                    {pagina}
                                </button>
                            ))}

                            <button
                                onClick={() => setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))}
                                disabled={paginaActual === totalPaginas}
                                className={`cursor-pointer px-3 py-1 rounded ${paginaActual === totalPaginas ? "bg-gray-500 text-gray-600 cursor-not-allowed" : "bg-blue-500 text-white"
                                    }`}
                            >
                                →
                            </button>
                        </div>
                        <div className="p-2 gap-1 flex items-center">
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                                Mostrando <span className="font-semibold">{indexInicial + 1}</span> –
                                <span className="font-semibold">
                                    {Math.min(indexOfLast, totalCategorias)}
                                </span> de <span className="font-semibold">{totalCategorias}</span> categorias
                            </p>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );

}
