import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { data, useParams } from 'react-router-dom';
import { db } from '../../firebase/firebase-server';
import { PERMISOS } from '../../config/permisos';

const EditUser = () => {
    const { id } = useParams(); // id del documento en Firestore

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [rol, setRol] = useState(' ');
    const [selectedPerms, setSelectedPerms] = useState([]);
    const [loading, setLoading] = useState(true);

    // 🔹 cargar datos del usuario
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const docRef = doc(db, 'user-admin', id);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setUsername(data.username);
                    setEmail(data.email);
                    setRol(data.rol);
                    setSelectedPerms(data.permisos || []);
                } else {
                    toast.error('Usuario no encontrado');
                }
            } catch (error) {
                console.error(error);
                toast.error('Error al cargar usuario');
            } finally {
                setLoading(false);
            }
        };


        fetchUser();
    }, [id]);
    console.log(rol);

    const togglePermiso = (permiso) => {
        if (selectedPerms.includes(permiso)) {
            setSelectedPerms(selectedPerms.filter(p => p !== permiso));
        } else {
            setSelectedPerms([...selectedPerms, permiso]);
        }
    };

    // 🔥 actualizar usuario
    const handleUpdate = async (e) => {
        e.preventDefault();

        try {
            let permisosFinales = selectedPerms;

            if (rol === 'admin') {
                permisosFinales = [];
            }

            const docRef = doc(db, 'user-admin', id);

            await updateDoc(docRef, {
                username,
                rol,
                permisos: permisosFinales,
            });

            toast.success('Usuario actualizado correctamente');
        } catch (error) {
            console.error(error);
            toast.error('Error al actualizar usuario');
        }
    };

    if (loading) return <p>Cargando...</p>;

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Editar usuario</h1>
            <form onSubmit={handleUpdate} className="p-8 border rounded w-full max-w-md space-y-4 bg-white dark:bg-gray-800 shadow-lg">
                <h1 className='font-bold'>Nombre de usuario: </h1>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full p-2 border rounded"
                />


                <h1 className='font-bold'>Rol:</h1>
                <input
                    type="text"
                    value={rol}
                    disabled // 🔒 normalmente no se cambia aquí
                    className="w-full p-2 border rounded bg-gray-500"
                />
                {rol !== "admin" && (
                    <div>
                        <p className="font-semibold mb-3 text-gray-700 dark:text-gray-200">
                            Permisos
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {PERMISOS.map((perm) => {
                                const activo = selectedPerms.includes(perm.id);

                                return (
                                    <button
                                        key={perm.id}
                                        type="button"
                                        onClick={() => togglePermiso(perm.id)}
                                        className={`
            px-3 py-1 rounded-full text-sm font-medium transition-all border
            ${activo
                                                ? 'bg-blue-600 text-white border-blue-600 shadow'
                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600'
                                            }
          `}
                                    >
                                        {perm.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                <button type="submit" className="bg-green-600 text-white w-full p-2 rounded">
                    Guardar cambios
                </button>
            </form>
        </div>
    );
};

export default EditUser;