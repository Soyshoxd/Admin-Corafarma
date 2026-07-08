import React, { useEffect, useState } from 'react'
import { db } from '../../firebase/firebase-server'
import { collection, doc, getDocs, onSnapshot, updateDoc } from 'firebase/firestore'
import Navbar from '../../components/navbar'
import { FaChevronDown } from "react-icons/fa"; // 🔹 ícono de flecha
import { ExportExcelButton } from '../../components/ExportExcelButton';
import { exportToExcel } from '../../utils/export-excel';

const Pedidos = () => {

  const [pedidos, setPedidos] = React.useState([])
  const [usersMap, setUsersMap] = useState({})
  const [pedidosExpandido, setPedidosExpandido] = useState(null)
  const [paginaActual, setPaginaActual] = useState(1);
  const pedidosPorPagina = 10;
  const [filtroPago, setFiltroPago] = useState("todos");
  const [filtroPedido, setFiltroPedido] = useState("todos");
  const [busqueda, setBusqueda] = useState("");


  //filtros
  const pedidosFiltrados = pedidos.filter((p) => {
    const coincidePedido =
      filtroPedido === "todos" || p.status === filtroPedido;
    const user = usersMap[p.userId] || {};
    const nombre = user.name?.toLowerCase() || "";
    const correo = user.email?.toLowerCase() || "";
    const referencia = p.orderId?.toLowerCase() || "";



    const coincideBusqueda =
      nombre.includes(busqueda.toLowerCase()) ||
      correo.includes(busqueda.toLowerCase()) ||
      referencia.includes(busqueda.toLowerCase());

    return coincidePedido && coincideBusqueda;
  });

  //paginacion
  const totalPedidos = pedidosFiltrados.length
  const totalPaginas = Math.ceil(totalPedidos / pedidosPorPagina)
  const indexOfLast = paginaActual * pedidosPorPagina
  const indexOfFirst = indexOfLast - pedidosPorPagina
  const pedidosPaginados = pedidosFiltrados.slice(indexOfFirst, indexOfLast)

  const exportarPedidos = () => {
    exportToExcel({
      fileName: "pedidos",
      sheets: [
        {
          name: "Pedidos",
          data: pedidosFiltrados,
          columns: [
            { header: "ID Pedido", value: (pedido) => pedido.orderId || pedido.id },
            { header: "Nombre cliente", value: (pedido) => usersMap[pedido.userId]?.name || "" },
            { header: "Correo cliente", value: (pedido) => usersMap[pedido.userId]?.email || "" },
            { header: "Total", value: (pedido) => `$${pedido.total}` },
            { header: "Estado de pedido", value: "status" },
            { header: "Fecha del pedido", value: "createdAt" },
            {
              header: "Productos",
              value: (pedido) => (pedido.items || []).map((prod) => {
                const opciones = prod.opciones
                  ? ` (${Object.entries(prod.opciones).map(([key, value]) => `${key}: ${value}`).join(", ")})`
                  : "";
                return `${prod.nombre} - ${prod.cantidad} x $${prod.precio}${opciones}`;
              }).join(" / "),
            },
          ],
        },
      ],
    });
  };

  useEffect(() => {
    // 🔹 Escuchar cambios en tiempo real de los pedidos
    const unsubscribePedidos = onSnapshot(collection(db, "orders"), (snapshot) => {
      const pedidosData = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

      pedidosData.sort((a, b) => {
        const fechaA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
        const fechaB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
        return fechaB - fechaA; // más nuevos primero
      });

      setPedidos(pedidosData);
    });

    // 🔹 Cargar usuarios (esto no cambia tanto, no necesita listener)
    const fetchUsers = async () => {
      const usersSnap = await getDocs(collection(db, "users"));
      const usersData = usersSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      const usersObj = {};
      usersData.forEach((u) => {
        usersObj[u.id] = u;
      });
      setUsersMap(usersObj);
    };

    fetchUsers();

    // 🧹 Limpiar el listener cuando se desmonta el componente
    return () => unsubscribePedidos();
  }, []);



  //FUNCION PARA CAMBIAR EL ESTADO DEL PEDIDO
  const cambiarEstado = async (id, nuevoEstado) => {
    const pedidoRef = doc(db, 'orders', id);
    await updateDoc(pedidoRef, { status: nuevoEstado });
    setPedidos(prevPedidos => prevPedidos.map(p => p.id === id ? { ...p, status: nuevoEstado } : p));
  }
  return (
    <div className="w-full mx-auto">
      <Navbar />
      <div className="p-2 sm:p-5 text-black bg-white dark:bg-gray-700 dark:text-white min-h-screen">
        <h2 className="text-3xl font-bold mb-4 text-center">Administrador de pedidos</h2>
        <div className="w-full flex flex-col sm:flex-row gap-2 sm:gap-4 justify-between items-center bg-gray-400 dark:bg-gray-800 p-2 sm:p-4 rounded-lg mb-4">
          <input
            type="text"
            placeholder="Buscar por ID o usuario..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-[25%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
          />

          <select
            value={filtroPedido}
            onChange={(e) => setFiltroPedido(e.target.value)}
            className="w-[40%] p-2 border-2 border-gray-400 bg-white dark:bg-gray-700 dark:text-white rounded"
          >
            <option value="todos">Todos los pedidos</option>
            <option value="pendiente">Pendiente</option>
            <option value="Preparando">Preparando</option>
            <option value="En camino">En camino</option>
            <option value="Entregado">Entregado</option>
          </select>
          <ExportExcelButton
            onClick={exportarPedidos}
            disabled={pedidosFiltrados.length === 0}
          />
        </div>
        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow min-h-145 flex flex-col justify-between">
          <table className="min-w-full table-auto border-collapse">
            <thead className="bg-gray-500 dark:bg-gray-900 border p-2">
              <tr>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">ID.Pedido</th>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Nombre cliente</th>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Correo cliente</th>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Total</th>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Estado de pedido</th>
                <th className="p-1 sm:p-2 border text-white text-xs sm:text-sm">Ver detalles</th>
              </tr>
            </thead>
            <tbody>
              {pedidosPaginados.map((p) => {
                const user = usersMap[p.userId] || {}
                return (
                  <React.Fragment key={p.id}>
                    <tr
                      className="border-t hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition">
                      <td className="p-2 border">{p.orderId}</td>
                      <td className="p-2 border">{user.name}</td>
                      <td className="p-2 border">{user.email}</td>
                      <td className="p-2 border">${p.total}</td>
                      <td className="p-2 border">
                        <select
                          value={p.status}
                          onChange={(e) => cambiarEstado(p.id, e.target.value)}
                          className={`border rounded w-full px-2 py-1 transition-all duration-200 
  bg-white dark:bg-gray-800
  ${p.status === "pendiente"
                              ? "text-yellow-600 dark:text-yellow-400"
                              : p.status === "Preparando"
                                ? "text-orange-500"
                                : p.status === "Listo para recoger"
                                  ? "text-blue-600"
                                  : p.status === "Entregado"
                                    ? "text-green-800"
                                    : "text-gray-600"
                            }`}
                        >
                          <option className='border text-yellow-400'>pendiente</option>
                          <option className='border text-orange-400'>Preparando</option>
                          <option className='border text-blue-600'>En camino</option>
                          <option className='border text-green-800'>Entregado</option>
                        </select>
                      </td>

                      {/* 🔽 Ícono giratorio */}
                      <td className="text-center border" onClick={() =>
                        setPedidosExpandido(pedidosExpandido === p.id ? null : p.id)
                      }>

                        <FaChevronDown
                          className={`mx-auto text-gray-400 transition-transform duration-300 ${pedidosExpandido === p.id ? "rotate-180" : ""
                            }`}
                        />
                      </td>
                    </tr>

                    {/* Fila expandible */}
                    {pedidosExpandido === p.id && (
                      <tr className="bg-gray-50 dark:bg-gray-800 border">
                        <td colSpan="6" className="p-4 animate-fadeIn">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-lg">🛒 Productos:</h4>
                            <ul className="list-disc pl-6 text-md text-black dark:text-gray-100">
                              {p.items?.map((prod, i) => (
                                <li key={i}>
                                  {prod.nombre} — {prod.cantidad} × ${prod.precio}
                                  {prod.opciones && (
                                    <ul className="list-circle pl-6 mt-1 text-sm text-gray-600 dark:text-gray-400">
                                      {Object.entries(prod.opciones).map(([key, value]) => (
                                        <li key={key}>{key}: {value}</li>
                                      ))}
                                    </ul>
                                  )}
                                  
                                </li>
                              ))}
                            </ul>
                            <p className="text-md text-black dark:text-gray-100">
                              Fecha del pedido: {p.createdAt?.toDate().toLocaleString()}
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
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
            <div className='p-2 gap-1 flex items-center'>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                Mostrando <span className="font-semibold">{indexOfFirst + 1} - </span>
                <span className="font-semibold">
                  {Math.min(indexOfLast, totalPedidos)}
                </span> de <span className="font-semibold">{totalPedidos}</span> pedidos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div >

  )
}

export default Pedidos
