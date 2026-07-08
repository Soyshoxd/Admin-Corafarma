import React, { useEffect, useState } from 'react'
import Navbar from '../../components/navbar'
import { Link } from 'react-router'
import { collection, deleteDoc, doc, getDocs, onSnapshot, orderBy, query } from 'firebase/firestore'
import { db } from '../../firebase/firebase-server'
import { InvalidateCacheButton } from '../../components/Invalidate-Cache'
import { ExportExcelButton } from '../../components/ExportExcelButton'
import { exportToExcel } from '../../utils/export-excel'

const TablaSlider = () => {
    const [banners, setBanners] = useState([])
    const bannersPorPagina = 10;
    const [paginaActual, setPaginaActual] = useState(1);

    useEffect(() => {
        const banner = onSnapshot(collection(db, "sliders"),
            //hace que firebase haga un snapshot cada vez que hay un cambio en la coleccion de sliders, y actualiza el estado de banners con los datos obtenidos
            (snapshot) => {
                //transformamos los datos obtenidos
                //snapshot.docs es un array de documentos 
                //cada documento tiene un id y un data() que contiene los datos del documento
                //pero firebase no incluye un id por eso se agrega manualmente
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));
                //actualizamos el estado de banners con los datos obtenidos
                setBanners(data);

            }
        )
        //cuando el componente se desmonta, se limpia el snapshot para evitar memory leaks
        return () => banner();
    }, [])

    // Eliminar Banner
    const EliminarBanner = async (banner) => {
        const confirmacion = window.confirm("¿Estás seguro que deseas eliminar este banner?");
        if (!confirmacion) return;
        if (banner.imagenPublicId) {
            await fetch("/api/delete-image", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    publicId: banner.imagenPublicId,
                }),
            });
        }
        try {
            await deleteDoc(doc(db, "sliders", banner.id));
            toast.success("Banner eliminada con éxito");
        } catch (error) {
            console.error("Error eliminando Banner:", error);
            toast.error("Error al eliminar el banner");
        }
    };
    const totalCampanas = banners.length
    const totalPaginas = Math.ceil(totalCampanas / bannersPorPagina)
    const indexOfLast = paginaActual * bannersPorPagina
    const indexOfFirst = indexOfLast - bannersPorPagina
    const bannersPaginados = banners.slice(indexOfFirst, indexOfLast)
    console.log("Campañas traidas", banners)

    return (
        <div className='w-full mx-auto'>
            <Navbar />
            <div className='bg-white dark:bg-gray-700 p-2 sm:p-5 min-h-screen text-black dark:text-white '>
                <div className='w-full justify-between flex flex-row bg-gray-400 dark:bg-gray-800 p-2 rounded-md mb-4 gap-3'>
                    <div className='w-[30%] flex items-center justify-center'>
                        <h2 className='text-2xl font-bold text-center'>Banners Principales</h2>
                    </div>
                    <div className='w-[70%]  gap-8 flex-row-reverse items-center flex'>
                        <Link to={`/admin/crear-banner`} className=' sm:w-auto'>
                            <button className='bg-green-500 font-bold px-5 py-2 rounded cursor-pointer hover:bg-green-600'>
                                Crear banner
                            </button>
                        </Link>
                        <InvalidateCacheButton label="Actualizar Banners" collection="sliders" />

                    </div>
                </div>
                <div className='overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow  flex flex-col '>
                    <table className='min-h-full table-auto border-collapse'>
                        <thead className='bg-gray-500 dark:bg-gray-900 border p-2'>
                            <tr>
                                <th className='p-1 sm:p-2 text-xs sm:text-sm border'>Imagen</th>
                                <th className='p-1 sm:p-2 text-xs sm:text-sm border'>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                bannersPaginados.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={2}
                                            className="text-center py-8 text-gray-500"
                                        >
                                                Aún no hay campañas creados.
                                        </td>
                                    </tr>
                                ) : (
                                    bannersPaginados.map((banner) => (
                                        <tr key={banner.id} className="bg-white dark:bg-gray-800">
                                            <td>
                                                <img src={banner.url} alt='Imagen de banner'
                                                    className="h-40 w-full object-cover rounded" />
                                            </td>
                                            <td className='p-2 border'>
                                                <div className="flex flex-col md:flex-row items-center justify-around">
                                                    <button
                                                        className="bg-red-600 text-white px-5 py-3 rounded cursor-pointer"
                                                        onClick={() => EliminarBanner(banner)}
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )))
                            }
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

export default TablaSlider
