import React, { useEffect } from 'react'
import img from '../assets/banner-inicio.png'
import { FaUsers } from "react-icons/fa";
import { IoDocumentTextOutline } from "react-icons/io5";
import { FiDatabase } from "react-icons/fi";
import { IoIosApps } from "react-icons/io";

import { collection, getDocs, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from '../firebase/firebase-server';
import Navbar from '../components/navbar';
import { BiPackage, BiTrendingUp, BiUser } from 'react-icons/bi';
import { CgShoppingCart } from 'react-icons/cg';
import { IoIosBriefcase } from "react-icons/io";

import { Link } from 'react-router-dom';


const Admin = () => {
    const [totalUsers, setTotalUsers] = React.useState(0)
    const [totalpedidos, setTotalPedidos] = React.useState(0)
    const [ventasRecientes, setVentasRecientes] = React.useState([]);

    const [totalProducts, setTotalProducts] = React.useState(0)

    useEffect(() => {
        const q = query(
            collection(db, "orders"),
            orderBy("createdAt", "desc"),
            limit(5)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const pedidosData = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
            setVentasRecientes(pedidosData);
        });

        return () => unsubscribe();
    }, []);




    useEffect(() => {
        const fetchData = async () => {
            const usuarios = await getDocs(collection(db, 'users'));
            const productos = await getDocs(collection(db, 'productos'));
            const pedidos = await getDocs(collection(db, 'orders'));

            setTotalPedidos(pedidos.size);
            setTotalUsers(usuarios.size);
            setTotalProducts(productos.size);
        };
        fetchData();
    }, [],)
    return (
        <div className='flex items-center flex-col min-h-screen transition-colors bg-gray-200 dark:bg-gray-700'>
            <Navbar />
            <div className='m-4 rounded-md bg-white dark:bg-gray-800 relative overflow-hidden'>
                <img src={img} alt="" className='object-cover' />
                <div className="absolute inset-0 flex flex-col  justify-center text-white p-5">
                    <h2 className="text-2xl font-bold text-left text-black dark:text-white md:text-6xl lg:text-7xl">Bienvenido,<br /> <span className='text-red-600'>Corafarma</span></h2>
                    <p className='text-[11px] font-light  text-black dark:text-white md:text-2xl'>Esto es lo que está pasando en tu página</p>
                </div>
            </div>
            <div className='flex flex-col md:flex-row gap-4 p-4 w-[90%] lg:w-[80%]'>
                <div className='bg-green-500  text-white p-4 rounded-md flex flex-row items-center justify-center gap-3 h-18 w-full'>
                    <div >
                        <FaUsers className='text-3xl md:text-3xl' />
                    </div>
                    <div className='flex flex-col items-center'>
                        <h2 className='text-xl md:text-md'>Total de usuarios</h2>
                        <p className='font-bold text-2xl md:text-md'>{totalUsers}</p>
                    </div>
                </div>
                <div className='bg-blue-900 text-white p-4 rounded-md mb-4 flex flex-row items-center justify-center gap-3 h-18 w-full'>
                    <div >
                        <IoDocumentTextOutline className='text-3xl md:text-3xl' />
                    </div>
                    <div className='flex flex-col items-center '>
                        <h2 className='text-xl md:text-md'>Total de ordenes</h2>
                        <p className='font-bold text-2xl md:text-md'>{totalpedidos}</p>
                    </div>
                </div>
                <div className='bg-red-600 text-white p-4 rounded-md mb-4 flex flex-row items-center justify-center gap-3 h-18 w-full'>
                    <div >
                        <FiDatabase className='text-2xl md:text-2xl' />
                    </div>
                    <div className='flex flex-col items-center'>
                        <h2 className='text-xl md:text-md'>Total de productos</h2>
                        <p className='font-bold text-2xl md:text-md'>{totalProducts}</p>
                    </div>
                </div>
            </div>
            <div className="w-full max-w-8xl p-4">
                {/* 🧾 Ventas Recientes */}
                <div className="w-full max-w-7xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden mb-6">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <IoDocumentTextOutline className="w-5 h-5 text-blue-600" />
                            Ventas Recientes
                        </h3>
                        <Link
                            to="/admin/pedidos"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                        >
                            Ver todos →
                        </Link>
                    </div>

                    {/* Encabezados */}
                    <div className="hidden md:grid md:grid-cols-5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-semibold border-b border-gray-200 dark:border-gray-700 px-6 py-2">
                        <p>ID Pedido</p>
                        <p>Total</p>
                        <p>Estado</p>
                        <p>Productos</p>
                    </div>

                    {/* Contenido */}
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {ventasRecientes.length === 0 ? (
                            <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                                No hay ventas recientes
                            </div>
                        ) : (
                            ventasRecientes.map((p) => (
                                <div
                                    key={p.id}
                                    className="grid grid-cols-1 md:grid-cols-5 px-6 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm text-gray-800 dark:text-gray-200"
                                >
                                    <p className="font-medium truncate">{p.orderId}</p>
                                    <p className="font-semibold">${p.total?.toLocaleString()}</p>



                                    {/* Estado del pedido con color */}
                                    <p>
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${p.status === "pendiente"
                                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-700 dark:text-yellow-100"
                                                : p.status === "Preparando"
                                                    ? "bg-orange-100 text-orange-800 dark:bg-orange-700 dark:text-orange-100"
                                                    : p.status === "Listo para recoger"
                                                        ? "bg-blue-100 text-blue-800 dark:bg-blue-700 dark:text-blue-100"
                                                        : p.status === "Entregado"
                                                            ? "bg-green-100 text-green-800 dark:bg-green-700 dark:text-green-100"
                                                            : "bg-gray-100 text-gray-800 dark:bg-gray-600 dark:text-gray-100"
                                                }`}
                                        >
                                            {p.status}
                                        </span>
                                    </p>

                                    {/* Productos */}
                                    <div className="space-y-1 mt-1">
                                        {p.items?.slice(0, 2).map((prod, i) => (
                                            <p key={i} className="text-xs truncate">
                                                {prod.nombre} × {prod.cantidad}
                                            </p>
                                        ))}
                                        {p.items?.length > 2 && (
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                +{p.items.length - 2} más
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>

            <div className="w-full max-w-8xl p-4">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 p-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Acciones Rápidas</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Link to="/admin/Crear-Producto">
                            <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 dark:hover:bg-gray-600 hover:bg-gray-300 transition-all duration-200 text-center w-full cursor-pointer">
                                <CgShoppingCart className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-300" />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 ">Crear Producto</span>
                            </button>
                        </Link>
                        <Link to="/admin/Pedidos">
                            <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 dark:hover:bg-gray-600 hover:bg-gray-300 transition-all duration-200 text-center w-full cursor-pointer">
                                <BiPackage className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-300" />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Ver Pedidos</span>
                            </button>
                        </Link>
                        <Link to="/admin/categorias">
                            <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 dark:hover:bg-gray-600 hover:bg-gray-300 transition-all duration-200 text-center w-full cursor-pointer">
                                <IoIosApps className="w-8 h-8 mx-auto mb-2 text-gray-400 dark:text-gray-300" />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Categorias</span>
                            </button>
                        </Link>
                        <Link to="/admin/campanas">
                            <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-yellow-500 dark:hover:bg-gray-600 hover:bg-gray-300 transition-all duration-200 text-center w-full cursor-pointer">
                                <IoIosBriefcase className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Ver Campañas</span>
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Admin