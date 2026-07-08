import React, { useEffect, useState } from "react";
import { db } from "../../firebase/firebase-server";
import {
    collection,
    query,
    orderBy,
    limit,
    startAfter,
    getDocs
} from "firebase/firestore";
import Navbar from "../../components/navbar";
import { ExportExcelButton } from "../../components/ExportExcelButton";
import { exportToExcel } from "../../utils/export-excel";

const USERS_PER_PAGE = 10;

const Users = () => {

    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [paginaActual, setPaginaActual] = useState(1);
    const [lastDocs, setLastDocs] = useState({});
    const [loading, setLoading] = useState(false);
    const [hayMas, setHayMas] = useState(true);

    // 🔹 traer usuarios
    const fetchUsers = async (page = 1) => {

        setLoading(true);

        try {

            let q;

            if (page === 1) {
                q = query(
                    collection(db, "users"),
                    orderBy("createdAt", "desc"),
                    limit(USERS_PER_PAGE)
                );
            } else {
                const lastDoc = lastDocs[page - 1];

                q = query(
                    collection(db, "users"),
                    orderBy("createdAt", "desc"),
                    startAfter(lastDoc),
                    limit(USERS_PER_PAGE)
                );
            }

            const snapshot = await getDocs(q);

            const usersData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            setUsuarios(usersData);

            setLastDocs(prev => ({
                ...prev,
                [page]: snapshot.docs[snapshot.docs.length - 1]
            }));

            if (snapshot.docs.length < USERS_PER_PAGE) {
                setHayMas(false);
            }

        } catch (error) {
            console.error("Error cargando usuarios", error);
        }

        setLoading(false);
    };

    // 🔹 cargar primera página
    useEffect(() => {
        fetchUsers(1);
    }, []);

    // 🔹 cambiar página
    const cambiarPagina = (pagina) => {
        setPaginaActual(pagina);
        fetchUsers(pagina);
    };

    // 🔹 filtro de búsqueda local
    const usuariosFiltrados = usuarios.filter((u) => {
        const nombre = u.name?.toLowerCase() || "";
        const correo = u.email?.toLowerCase() || "";

        return (
            nombre.includes(busqueda.toLowerCase()) ||
            correo.includes(busqueda.toLowerCase())
        );
    });

    const exportarUsuarios = () => {
        exportToExcel({
            fileName: "usuarios",
            sheets: [
                {
                    name: "Usuarios",
                    data: usuariosFiltrados,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Nombre", value: (usuario) => usuario.name || "Sin nombre" },
                        { header: "Email", value: "email" },
                        { header: "Rol", value: (usuario) => usuario.role || "usuario" },
                        { header: "Fecha", value: "createdAt" },
                    ],
                },
            ],
        });
    };

    return (
        <div className="w-full mx-auto">

            <Navbar />

            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <h2 className="text-3xl font-bold mb-4 text-center">Administrador de usuarios</h2>
                {/* BUSCADOR */}
                <div className="w-full flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between items-center bg-gray-400 dark:bg-gray-800 p-2 sm:p-4 rounded-lg mb-4">
                    <input
                        type="text"
                        placeholder="Buscar por ID o usuario..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="w-[25%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
                    />
                    <ExportExcelButton
                        onClick={exportarUsuarios}
                        disabled={usuariosFiltrados.length === 0}
                    />
                </div>

                {/* TABLA */}
                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded shadow">

                    <table className="min-w-full table-auto border-collapse">

                        <thead className="bg-gray-500">
                            <tr>
                                <th className="p-2 border text-white">ID</th>
                                <th className="p-2 border text-white">Nombre</th>
                                <th className="p-2 border text-white">Email</th>
                                <th className="p-2 border text-white">Rol</th>
                                <th className="p-2 border text-white">Fecha</th>
                            </tr>
                        </thead>

                        <tbody>

                            {usuariosFiltrados.map((u) => (

                                <tr key={u.id} className="border hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer">

                                    <td className="p-2 border">{u.id}</td>

                                    <td className="p-2 border">
                                        {u.name || "Sin nombre"}
                                    </td>

                                    <td className="p-2 border">
                                        {u.email}
                                    </td>

                                    <td className="p-2 border">
                                        {u.role || "usuario"}
                                    </td>

                                    <td className="p-2 border">
                                        {u.createdAt?.toDate().toLocaleDateString()}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {/* PAGINACIÓN */}
                <div className="flex gap-2 mt-4">

                    <button
                        onClick={() => cambiarPagina(paginaActual - 1)}
                        disabled={paginaActual === 1}
                        className="px-3 py-1 bg-gray-400 rounded"
                    >
                        ←
                    </button>

                    <span className="px-3 py-1 bg-blue-500 text-white rounded">
                        {paginaActual}
                    </span>

                    <button
                        onClick={() => cambiarPagina(paginaActual + 1)}
                        disabled={!hayMas}
                        className="px-3 py-1 bg-blue-500 text-white rounded"
                    >
                        →
                    </button>

                </div>

                {loading && (
                    <p className="mt-3 text-gray-500">Cargando usuarios...</p>
                )}

            </div>

        </div>
    );
};

export default Users;
