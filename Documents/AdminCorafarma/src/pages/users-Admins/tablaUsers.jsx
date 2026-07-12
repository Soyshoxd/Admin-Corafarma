import React, { useEffect, useState } from 'react';
import { collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { db } from '../../firebase/firebase-server';
import Navbar from '../../components/navbar';
import { ExportExcelButton } from '../../components/ExportExcelButton';
import { exportToExcel } from '../../utils/export-excel';

const UsersTable = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🔹 obtener usuarios
    const fetchUsers = async () => {
        try {
            const querySnapshot = await getDocs(collection(db, 'user-admin'));
            const data = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setUsers(data);
        } catch (error) {
            console.error(error);
            toast.error('Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    console.log(users);
    if (loading) return <p className="text-center">Cargando usuarios...</p>;

    const exportarUsuariosAdmin = () => {
        exportToExcel({
            fileName: "usuarios-administrativos",
            sheets: [
                {
                    name: "Usuarios admin",
                    data: users,
                    columns: [
                        { header: "ID", value: "id" },
                        { header: "Usuario", value: "username" },
                        { header: "Correo", value: "email" },
                        { header: "Rol", value: "rol" },
                        { header: "Permisos", value: (user) => user.rol === "admin" ? "Todos" : user.permisos || [] },
                    ],
                },
            ],
        });
    };

    return (
        <div className="w-full mx-auto">
            <Navbar />
            <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
                <div className="flex flex-col md:flex-row gap-2 justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">Usuarios administrativos</h2>
                    
                </div>

                <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded shadow">

                    <table className="min-w-full table-auto border-collapse">

                        {/* HEADER */}
                        <thead className="bg-gray-500 dark:bg-gray-900 border p-2">
                            <tr>
                                <th className="p-3 text-left border">Usuario</th>
                                <th className="p-3 text-left border">Correo</th>
                                <th className="p-3 text-left border">Rol</th>
                                <th className="p-3 text-left border">Permisos</th>
                                <th className="p-3 text-center border">Acciones</th>
                            </tr>
                        </thead>

                        {/* BODY */}
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="border hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer">

                                    <td className="p-3 border">{user.username}</td>
                                    <td className="p-3 border">{user.email}</td>

                                    {/* ROL */}
                                    <td className="p-3 border">
                                        <span className={`
                    px-2 py-1 rounded text-md font-semibold
                    ${user.rol === 'admin' ? 'bg-green-500 text-white' :
                                                user.rol === 'commynitymanager' ? 'bg-blue-500 text-white' : user.rol === 'domiciliario' ? 'bg-purple-500 text-white' :
                                                    'bg-gray-400 text-white'}
                  `}>
                                            {user.rol}
                                        </span>
                                    </td>

                                    {/* PERMISOS */}
                                    <td className="p-3 border">
                                        {user.rol === 'admin' ? (
                                            <span className="text-green-400 font-semibold">Todos</span>
                                        ) : (
                                            <div className="flex flex-wrap gap-1">
                                                {user.permisos?.map((perm, i) => (
                                                    <span key={i} className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded text-base">
                                                        {perm}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </td>

                                    {/* ACCIONES */}
                                    <td className="p-3 text-center space-x-2">
                                        {
                                            user.rol == 'admin' ? (
                                                <span className="text-gray-500 italic">No editable</span>
                                            ):(
                                                <Link
                                                    to={`/admin/editar-user/${user.id}`}
                                                    className="bg-orange-400 hover:bg-orange-600 text-white px-3 py-1 rounded"
                                                >
                                                    Editar
                                                </Link>
                                            )
                                        }
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsersTable;
