import { useEffect, useState, useRef } from 'react';
import { AiOutlineTeam } from 'react-icons/ai';
import { FaBars, FaBoxOpen, FaClipboardCheck, FaRegImages, FaTimes, FaUserCircle, FaUsers } from 'react-icons/fa';
import { IoGridOutline } from "react-icons/io5";
import { TbWorld } from 'react-icons/tb';
import { VscGraph } from 'react-icons/vsc';
import { Link, useLocation } from 'react-router-dom';
import { MdCampaign } from "react-icons/md";
import { GoGraph } from "react-icons/go";
import { FaPeopleGroup } from "react-icons/fa6";
import { FaChevronDown } from "react-icons/fa";
import { MdMarkEmailUnread } from "react-icons/md";

import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { FiLogOut } from 'react-icons/fi';


const Navbar = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const toggleMenu = () => setMenuAbierto(!menuAbierto);
  const toggleUserMenu = () => setUserMenuAbierto((prev) => !prev);
  const [userMenuAbierto, setUserMenuAbierto] = useState(false);

  const userMenuRef = useRef(null);

  const [openGroups, setOpenGroups] = useState({
    general: true,
    catalogo: false,
    usuarios: false,
    marketing: false,
    ventas: false,
  });
  const handleLogout = async () => {
    try {
      await logout();
      setUserMenuAbierto(false);
      navigate('/login');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  const toggleGroup = (group) => {
    setOpenGroups((prev) => {
      const wasOpen = prev[group];

      return {
        general: false,
        catalogo: false,
        usuarios: false,
        marketing: false,
        ventas: false,
        [group]: !wasOpen,
      };
    });
  };

  const location = useLocation();

  // Función para verificar si la ruta está activa
 const isActive = (paths) => {
  if (!Array.isArray(paths)) {
    paths = [paths];
  }

  return paths.includes(location.pathname);
};

  const { userData, user, logout } = useAuth();

  const tienePermiso = (permiso) => {
    if (userData?.rol === 'admin') return true; // 👈 acceso total

    return userData?.permisos?.includes(permiso);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  return (
    <>
      {/* Top Bar */}
      <nav className="bg-black text-white p-4 flex items-center justify-between w-full">
        <button onClick={toggleMenu} className="text-2xl cursor-pointer">
          <FaBars />
        </button>

        <h1 className="text-xl font-bold w-full md:w-[20%]">Panel Admin</h1>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          {/* ===== Usuario ===== */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={toggleUserMenu}
              className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <FaUserCircle className="text-2xl" />
              <p className="text-sm font-semibold text-white truncate">
                {userData?.rol || user?.username || 'Usuario'}
              </p>
              <FaChevronDown
                className={`text-xs transition-transform duration-200 ${userMenuAbierto ? "rotate-180" : ""}`}
              />
            </button>

            {userMenuAbierto && (
              <div className="absolute right-0 mt-2 w-56 bg-zinc-900 rounded-xl shadow-lg overflow-hidden z-50 border border-zinc-800">
                <div className="px-4 py-3 border-b border-zinc-800">
                  <p className="text-sm font-semibold text-white truncate">
                    {userData?.nombre || 'Usuario'}
                  </p>
                  {userData?.rol && (
                    <p className="text-xs text-red-500 mt-1 capitalize">{userData.rol}</p>
                  )}
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-300 hover:bg-zinc-800 hover:text-red-500 transition-colors cursor-pointer"
                >
                  <FiLogOut />
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Sidebar */}
      <div
        className={`fixed overflow-y-auto top-0 left-0 h-full w-64 bg-black text-white p-6 transition-transform z-50 ${menuAbierto ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold">Menú</h2>
          <button onClick={toggleMenu} className="text-xl cursor-pointer">
            <FaTimes />
          </button>
        </div>
        <ul className="space-y-3">

          {/* ================= GENERAL ================= */}

          {(tienePermiso("dashboard") || tienePermiso("estadisticas")) && (
            <li className={`rounded-xl bg-zinc-900 overflow-hidden ${isActive("/admin","/admin/estadisticas") ? "text-red-500" : "text-gray-300"}`}>

              <button
                onClick={() => toggleGroup("general")}
                className="w-full flex justify-between items-center px-4 py-3 hover:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <IoGridOutline className="text-xl" />
                  <span className="font-semibold">General</span>
                </div>

                <FaChevronDown
                  className={`transition-transform duration-300 ${openGroups.general ? "rotate-180" : ""
                    }`}
                />
              </button>

              <div
                className={`transition-all duration-300 overflow-hidden ${openGroups.general
                  ? "max-h-40 opacity-100"
                  : "max-h-0 opacity-0"
                  }`}
              >

                <ul className="pb-2">

                  {tienePermiso("dashboard") && (
                    <li
                      className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin")
                        ? "text-red-500 font-bold"
                        : "text-gray-300"
                        }`}
                    >
                      <IoGridOutline />
                      <Link to="/admin">Dashboard</Link>
                    </li>
                  )}

                  {tienePermiso("estadisticas") && (
                    <li
                      className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/estadisticas")
                        ? "text-red-500 font-bold"
                        : "text-gray-300"
                        }`}
                    >
                      <GoGraph />
                      <Link to="/admin/estadisticas">Estadísticas</Link>
                    </li>
                  )}

                </ul>

              </div>
            </li>
          )}

          {/* ================= USUARIOS ================= */}

          {(tienePermiso("users") || tienePermiso("users-admin")) && (
            <li className={`rounded-xl bg-zinc-900 overflow-hidden ${isActive(["/admin/users", "/admin/users-admin"]) ? "text-red-500" : "text-gray-300"}`}>

              <button
                onClick={() => toggleGroup("usuarios")}
                className="w-full flex justify-between items-center px-4 py-3 hover:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FaUsers />
                  <span className="font-semibold">Usuarios</span>
                </div>

                <FaChevronDown
                  className={`transition-transform duration-300 ${openGroups.usuarios ? "rotate-180" : ""
                    }`}
                />
              </button>

              <div
                className={`transition-all duration-300 overflow-hidden ${openGroups.usuarios
                  ? "max-h-40 opacity-100"
                  : "max-h-0 opacity-0"
                  }`}
              >

                <ul className="pb-2">

                  {tienePermiso("users") && (
                    <li
                      className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/users")
                        ? "text-red-500 font-bold"
                        : "text-gray-300"
                        }`}
                    >
                      <FaUsers />
                      <Link to="/admin/users">Usuarios</Link>
                    </li>
                  )}

                  {tienePermiso("users-admin") && (
                    <li
                      className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/users-admin")
                        ? "text-red-500 font-bold"
                        : "text-gray-300"
                        }`}
                    >
                      <FaPeopleGroup />
                      <Link to="/admin/users-admin">Equipo</Link>
                    </li>
                  )}

                </ul>

              </div>

            </li>
          )}

          {/* ================= CATÁLOGO ================= */}

          {(tienePermiso("productos") ||
            tienePermiso("categorias") ||
            tienePermiso("marcas")) && (

              <li className={`rounded-xl bg-zinc-900 overflow-hidden ${isActive(["/admin/productos", "/admin/categorias","/admin/marcas"]) ? "text-red-500" : "text-gray-300"}`}>
                <button
                  onClick={() => toggleGroup("catalogo")}
                  className="w-full flex justify-between items-center px-4 py-3 hover:bg-zinc-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <VscGraph />
                    <span className="font-semibold">Catálogo</span>
                  </div>

                  <FaChevronDown
                    className={`transition-transform duration-300 ${openGroups.catalogo ? "rotate-180" : ""
                      }`}
                  />
                </button>

                <div
                  className={`transition-all duration-300 overflow-hidden ${openGroups.catalogo
                    ? "max-h-60 opacity-100"
                    : "max-h-0 opacity-0"
                    }`}
                >

                  <ul className="pb-2">

                    {tienePermiso("productos") && (
                      <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/productos") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                        <VscGraph />
                        <Link to="/admin/productos">Productos</Link>
                      </li>
                    )}

                    {tienePermiso("categorias") && (
                      <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/categorias") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                        <TbWorld />
                        <Link to="/admin/categorias">Categorías</Link>
                      </li>
                    )}

                    {tienePermiso("marcas") && (
                      <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/marcas") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                        <FaClipboardCheck />
                        <Link to="/admin/marcas">Marcas</Link>
                      </li>
                    )}

                  </ul>

                </div>

              </li>
            )}

          {/* ================= MARKETING ================= */}

          {(tienePermiso("campanas") || tienePermiso("banners") || tienePermiso("emails")) && (
            <li className={`rounded-xl bg-zinc-900 overflow-hidden ${isActive(["/admin/campanas", "/admin/banners","/admin/emails"]) ? "text-red-500" : "text-gray-300"}`}>
              <button
                onClick={() => toggleGroup("marketing")}
                className="w-full flex justify-between items-center px-4 py-3 hover:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MdCampaign />
                  <span className="font-semibold">Marketing</span>
                </div>

                <FaChevronDown
                  className={`transition-transform duration-300 ${openGroups.marketing ? "rotate-180" : ""
                    }`}
                />
              </button>

              <div
                className={`transition-all duration-300 overflow-hidden ${openGroups.marketing
                  ? "max-h-40 opacity-100"
                  : "max-h-0 opacity-0"
                  }`}
              >

                <ul className="pb-2">

                  {tienePermiso("campanas") && (
                    <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/campanas") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                      <MdCampaign />
                      <Link to="/admin/campanas">Campañas</Link>
                    </li>
                  )}

                  {tienePermiso("banners") && (
                    <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/banners") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                      <FaRegImages />
                      <Link to="/admin/banners">Banners</Link>
                    </li>
                  )}
                  {tienePermiso("emails") && (
                    <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/emails") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                      <MdMarkEmailUnread />
                      <Link to="/admin/emails">Emails</Link>
                    </li>
                  )}

                </ul>

              </div>

            </li>
          )}

          {/* ================= VENTAS ================= */}

          {tienePermiso("pedidos") && (
           <li className={`rounded-xl bg-zinc-900 overflow-hidden ${isActive(["/admin/pedidos"]) ? "text-red-500" : "text-gray-300"}`}>

              <button
                onClick={() => toggleGroup("ventas")}
                className="w-full flex justify-between items-center px-4 py-3 hover:bg-zinc-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FaBoxOpen />
                  <span className="font-semibold">Ventas</span>
                </div>

                <FaChevronDown
                  className={`transition-transform duration-300 ${openGroups.ventas ? "rotate-180" : ""
                    }`}
                />
              </button>

              <div
                className={`transition-all duration-300 overflow-hidden ${openGroups.ventas
                  ? "max-h-24 opacity-100"
                  : "max-h-0 opacity-0"
                  }`}
              >

                <ul className="pb-2">

                  <li className={`flex items-center gap-3 px-10 py-2 hover:bg-zinc-800 transition ${isActive("/admin/pedidos") ? "text-red-500 font-bold" : "text-gray-300"}`}>
                    <FaBoxOpen />
                    <Link to="/admin/pedidos">Pedidos</Link>
                  </li>

                </ul>

              </div>

            </li>
          )}

        </ul>
      </div>

      {/* Overlay para cerrar si se hace clic afuera */}
      {menuAbierto && (
        <div
          className="fixed inset-0 z-40"
          onClick={toggleMenu}
        />
      )}
    </>
  );
};

export default Navbar;
