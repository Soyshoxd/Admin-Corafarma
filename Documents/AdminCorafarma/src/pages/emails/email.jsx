"use client"

import { useEffect, useState }
    from "react"
import { Link, useNavigate }
    from "react-router-dom"

import { db }
    from "../../firebase/firebase-server"

import {
    collection,
    deleteDoc,
    doc,
    getDocs
}
    from "firebase/firestore"
import Navbar from "../../components/navbar"
import { InvalidateCacheButton } from "../../components/Invalidate-Cache"
import { toast } from "sonner"
import { ExportExcelButton } from "../../components/ExportExcelButton"
import { exportToExcel } from "../../utils/export-excel"

export default function Emails() {

    const navigate = useNavigate()
    const [emails, setEmails] = useState([])
    const [searchTerm, setSearchTerm] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const emailsPorPagina = 10;


    async function loadEmails() {

        const snapshot =
            await getDocs(
                collection(
                    db,
                    "emails"
                )
            )

        const data =
            snapshot.docs.map(
                doc => ({
                    id: doc.id,
                    ...doc.data()
                })
            )

        setEmails(data)
    }

    useEffect(() => {

        loadEmails()

    }, [])

    async function sendTest(
        emailId
    ) {

        try {

            const response =
                await fetch(
                    "https://tienda-corafarma.vercel.app/api/process-manual-emails",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            emailId
                        })
                    }
                )

            const data =
                await response.json()

            if (!response.ok) {

                throw new Error(
                    data.error
                )
            }

            alert(
                "Correo enviado 🚀"
            )

        } catch (error) {

            console.error(error)

            alert(
                error.message
            )
        }
    }

    //Eliminar Email
    const EliminarEmail = async (email) => {
        const confirmacion = window.confirm(
            "¿Estás seguro que deseas eliminar este email?"
        );

        if (!confirmacion) return;

        try {

            await deleteDoc(doc(db, "emails", email.id));

            setEmails(prev =>
                prev.filter(item => item.id !== email.id)
            );

            toast.success("Email eliminado con éxito");

        } catch (error) {

            console.error(error);
            toast.error("Error al eliminar el Email");

        }
    };

    const filteredEmails = emails.filter((email) => {
        const text = `${email.title} ${email.subject} ${email.id}`.toLowerCase();

        return searchTerm
            .toLowerCase()
            .split(" ")
            .every(word => text.includes(word));
    });

    // Calcular emails por página
    const totalPaginas = Math.ceil(filteredEmails.length / emailsPorPagina);
    const totalCategorias = filteredEmails.length
    const indexInicial = (paginaActual - 1) * emailsPorPagina;
    const indexOfLast = paginaActual * emailsPorPagina
    const indexOfFirst = indexOfLast - emailsPorPagina
    const emailsPagina = filteredEmails.slice(indexInicial, indexInicial + emailsPorPagina);



    return (

        <div>
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de correos</h2>
                {/* Filtro */}
                <div className="flex items-center  flex-col">
                    <div className="w-full flex flex-col md:flex-row justify-between p-3 gap-2 items-center">
                        <input
                            type="text"
                            placeholder="Buscar por nombre o ID"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setPaginaActual(1); // Reiniciar a página 1 al buscar
                            }}
                            className="w-full sm:w-[30%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                        />
                        <div className="w-full md:w-auto flex flex-col md:flex-row gap-1">
                            {/*Btn crear emails */}
                            <Link to={`/admin/crear-email`}>
                                <button className="cursor-pointer bg-green-500 text-white font-bold w-full px-5 py-3 rounded">Crear Correo </button>
                            </Link>
                            
                        </div>
                    </div>
                    {/* Tabla */}

                    <table className="w-full border-collapse">
                        <thead className="bg-gray-500 dark:bg-gray-900 text-black dark:text-white">
                            <tr>
                                <th className="p-2 border">Título interno</th>
                                <th className="p-2 border">Asunto</th>
                                <th className="p-2 border">ID</th>
                                <th className="p-2 border">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {

                                filteredEmails.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="text-center py-8 text-gray-500"
                                        >
                                            {searchTerm
                                                ? "No se encontraron correos."
                                                : "Aún no hay correos creados."}
                                        </td>
                                    </tr>
                                ) : (
                                    emailsPagina.map(
                                        email => (

                                            <tr key={email.id} className="bg-white dark:bg-gray-800 text-black dark:text-white">
                                                <td className="p-2 border">{email.title}</td>
                                                <td className="p-2 border">
                                                    {email.subject}
                                                </td>
                                                <td className="p-2 border">
                                                    {" "}
                                                    {email.id}
                                                </td>
                                                <td className="p-2 border flex flex-col md:flex-row justify-center items-center">
                                                    <button
                                                        onClick={() =>
                                                            sendTest(email.id)
                                                        }
                                                        className="bg-yellow-600 text-white px-3 py-2 rounded mt-2 ml-2"
                                                    >
                                                        Enviar correo
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            navigate(
                                                                `/admin/editar-email/${email.id}`
                                                            )
                                                        }
                                                        className="bg-blue-600 text-white px-3 py-2 rounded mt-2 ml-2"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button className="bg-red-600 text-white px-3 py-2 mt-2 ml-2 rounded cursor-pointer" onClick={() => EliminarEmail(email)}>Eliminar</button>

                                                </td>
                                            </tr>
                                        )
                                    )
                                )
                            }
                        </tbody>
                    </table>

                    {/* Paginación con botones flecha */}
                    <div className="flex items-center gap-2 justify-between w-full">
                        <div className='m-4 p-2 gap-1 flex  items-center'>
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
    )
}
