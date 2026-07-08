import { useState, useEffect } from "react";
import { getKpis } from "../../../lib/getKpis";
import AreaChart from "../../components/grafica";
import { getUsuariosPorMes } from "../../../lib/getUsuariosPorMes";
import GraficoDona from "../../components/GraficoDona";
import { getCategorias } from "../../../lib/getCategorias";
import { getProductosBuscados, getProductosCarrito, getProductosMasVistos, getProductosVentas, getTopProductosScore } from "../../../lib/getsProductos";
import { getCampaignStats } from "../../../lib/getCampaignStats";
import HBar from "../../components/EstadisProductos";
import { getIngresosPorMes } from "../../../lib/getIngresosPorMes";
import Navbar from "../../components/navbar";
import { ExportExcelButton } from "../../components/ExportExcelButton";
import { exportStatisticsExcel } from "../../utils/export-statistics-excel";

// ─── Datos estáticos (reemplaza con tu API) ───────────────────────────────────
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];





const embudo = [
  { label: "Visitas", val: 84200, color: "#6366f1" },
  { label: "Producto", val: 31400, color: "#a855f7" },
  { label: "Carrito", val: 12800, color: "#10b981" },
  { label: "Pago", val: 5600, color: "#f97316" },
  { label: "Compra", val: 3421, color: "#ec4899" },
];


const catBadge = {
  "Electrónica": "bg-indigo-900/50 text-indigo-300",
  "Deporte": "bg-orange-900/50 text-orange-300",
  "Ropa": "bg-purple-900/50 text-purple-300",
  "Hogar": "bg-emerald-900/50 text-emerald-300",
  "Belleza": "bg-pink-900/50 text-pink-300",
};

// ─── Componentes auxiliares ───────────────────────────────────────────────────

function KpiCard({ label, value, delta, up, color }) {
  const accent = {
    blue: "from-indigo-500 to-violet-500",
    green: "from-emerald-400 to-teal-400",
    amber: "from-orange-400 to-amber-400",
    pink: "from-pink-400 to-fuchsia-400",
  }[color];

  return (
    <div className="relative bg-gray-500 dark:bg-gray-800 border border-zinc-800 rounded-2xl p-5 overflow-hidden">
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent}`} />
      <p className="text-xs md:text-lg text-gray-800 dark:text-zinc-400 uppercase tracking-widest font-semibold mb-2">{label}</p>
      <p className="text-3xl md:text-4xl font-bold text-white font-mono">{value}</p>
    </div>
  );
}



function Card({ title, children, className = "" }) {
  return (
    <div className={`bg-gray-500 dark:bg-gray-800 border border-zinc-800 rounded-2xl p-5 ${className}`}>
      <p className="text-xs md:text-lg text-gray-800 dark:text-zinc-400 uppercase tracking-widest font-semibold mb-4">{title}</p>
      {children}
    </div>
  );
}





// ─── Dashboard principal ──────────────────────────────────────────────────────
export default function Estadisticas() {
  const [mesActivo, setMesActivo] = useState(11);
  const [kpisData, setKpisData] = useState(null);
  const [usuariosPorMes, setUsuariosPorMes] = useState([]);
  const [mesUsuarios, setMesUsuarios] = useState(11);
  const [mesIngresos, setMesIngresos] = useState(11);
  const usuariosMesActual = usuariosPorMes[mesActivo] || 0;
  const [categorias, setCategorias] = useState([]);
  const [topProductos, setTopProductos] = useState([]);
  const [masVistos, setMasVistos] = useState([]);
  const [masCarrito, setMasCarrito] = useState([]);
  const [masBuscados, setMasBuscados] = useState([]);
  const [modoProductos, setModoProductos] = useState("ventas");
  const [topScore, setTopScore] = useState([]);
  const [campaignStats, setCampaignStats] = useState(null);
  const [ingresosPorMes, setIngresosPorMes] = useState(new Array(12).fill(0));
  const [exportandoExcel, setExportandoExcel] = useState(false);




  const dataMap = {
    ventas: topProductos.map(p => ({
      name: p.name,
      val: p.ventas
    })),
    vistos: masVistos,
    carrito: masCarrito,
    buscados: masBuscados
  };

  useEffect(() => {
    const fetchData = async () => {
      const [
        topVentas,
        vistos,
        carrito,
        buscados
      ] = await Promise.all([
        getProductosVentas(),
        getProductosMasVistos(),
        getProductosCarrito(),
        getProductosBuscados()
      ]);

      setTopProductos(topVentas);
      setMasVistos(vistos);
      setMasCarrito(carrito);
      setMasBuscados(buscados);
    };

    fetchData();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const kpis = await getKpis();
      setKpisData(kpis);

      const usuariosMes = await getUsuariosPorMes();
      setUsuariosPorMes(usuariosMes);

      const cats = await getCategorias();
      setCategorias(cats);
      const data = await getTopProductosScore();
      setTopScore(data);

      const campaignData =
        await getCampaignStats();

      setCampaignStats(campaignData);
      const ingresosMes = await getIngresosPorMes();
      setIngresosPorMes(ingresosMes);
    };

    fetchData();
  }, []);
  console.log({ topScore });


  const kpis = kpisData ? [
    {
      label: "Ingresos totales",
      value: `$${(kpisData.ingresos / 1000).toFixed(1)}K`,
      delta: "+0%", // luego lo hacemos dinámico
      up: true,
      color: "blue",
    },
    {
      label: "Usuarios activos",
      value: kpisData.usuariosActivos.toLocaleString(),
      delta: "+0%",
      up: true,
      color: "green",
    },
    {
      label: "Pedidos completados",
      value: kpisData.pedidosCompletados.toLocaleString(),
      delta: "+0%",
      up: true,
      color: "amber",
    },
    {
      label: "Tasa de conversión",
      value: `${kpisData.conversion}%`,
      delta: "+0%",
      up: true,
      color: "pink",
    },
  ] : [];

  const exportarEstadisticas = async () => {
    setExportandoExcel(true);

    try {
      await exportStatisticsExcel({
        meses: MESES,
        kpis,
        ingresosPorMes,
        usuariosPorMes,
        categorias,
        topScore,
        topProductos,
        masVistos,
        masCarrito,
        masBuscados,
        campaignStats,
      });
    } catch (error) {
      console.error("Error exportando estadisticas:", error);
      alert("No se pudo generar el Excel de estadisticas.");
    } finally {
      setExportandoExcel(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const data = await getKpis();
      setKpisData(data);
    };

    fetchData();
  }, []);


  return (
    <div className="w-full mx-auto ">
      <Navbar />
      <div className="min-h-screen text-black bg-white dark:bg-gray-700 dark:text-white p-6 font-sans">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold mb-4 text-center">Estadisticas de la tienda</h2>
          </div>
          <div className="flex items-center gap-2">
            <ExportExcelButton
              onClick={exportarEstadisticas}
              disabled={!kpisData || exportandoExcel}
              label={exportandoExcel ? "Generando Excel..." : "Exportar a Excel"}
            />
            <div className="flex items-center gap-2 bg-gray-400 dark:bg-gray-800 border border-zinc-800 rounded-full px-4 py-1.5 text-xs text-blue-700 dark:text-blue-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              En vivo
            </div>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          {kpis.map((k) => <KpiCard key={k.label} {...k} />)}
        </div>


        {/* Fila 1: Ingresos por mes + Categorías */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
          <Card title="Ingresos por mes" className="lg:col-span-1">

            {/* selector igual que usuarios */}
            <div className="flex gap-1 flex-wrap mb-4">
              {MESES.map((m, i) => (
                <button
                  key={m}
                  onClick={() => setMesIngresos(i)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] border ${mesIngresos === i
                    ? "bg-blue-600/50 dark:bg-blue-500/20 dark:border-blue-500/40 text-indigo-100"
                    : " border-zinc-400 text-zinc-200"
                    }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <AreaChart data={ingresosPorMes} color="#2163e4" dataKey="ingresos" />

            <p className="text-right text-xs md:text-lg font-bold text-zinc-400 dark:text-zinc-600
             font-mono mt-2">
              {MESES[mesIngresos]}:{" "}
              <span className="text-blue-400">
                ${ingresosPorMes[mesIngresos]?.toLocaleString()}
              </span>
            </p>
          </Card>
          <Card title="Usuarios por mes" className="lg:col-span-1">
            {/* Selector de mes */}
            <div className="flex gap-1 flex-wrap mb-4">
              {MESES.map((m, i) => {
                const currentMonth = new Date().getMonth();
                if (i > currentMonth) return null; // Solo mostrar hasta el mes actual
                return (

                  <button
                    key={m}
                    onClick={() => setMesUsuarios(i)}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] border transition-all ${mesUsuarios === i
                      ? "bg-green-600/50 dark:bg-green-500/20 dark:border-green-500/40 text-indigo-100"
                      : " border-zinc-400 text-zinc-200"
                      }`}
                  >
                    {m}
                  </button>
                );

              })}
            </div>
            {usuariosPorMes.length > 0 && (
              <AreaChart data={usuariosPorMes} color="#10b981" dataKey="usuarios" />
            )}
            <p className="text-right text-xs md:text-lg font-bold text-zinc-400 dark:text-zinc-600 font-mono mt-2">
              {MESES[mesUsuarios]}: <span className="text-blue-400">
                {usuariosPorMes.length > 0
                  ? usuariosPorMes[mesUsuarios].toLocaleString()
                  : "0"}
              </span> usuarios
            </p>
          </Card>


        </div>

        {/* Fila 2: Más buscados + Carrito + Embudo */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
          <Card title="Ventas por categoría">
            <GraficoDona data={categorias} className="lg:col-span-1" />
          </Card>

          <Card title={dataMap[modoProductos] ? `Top productos por ${modoProductos}` : "Top productos"} className="lg:col-span-2">
            <div className="flex gap-2 mb-4">
              <button className={`px-2.5 py-0.5 rounded-full text-[11px] xl:text-base border transition-all ${modoProductos === "ventas"
                ? "bg-orange-600/20 border-orange-500/40 text-orange-300"
                : "border-zinc-800 dark:border-zinc-600 text-zinc-800 dark:text-zinc-300 hover:border-zinc-600 hover:text-zinc-400"
                }`} onClick={() => setModoProductos("ventas")}>Ventas</button>
              <button className={`px-2.5 py-0.5 rounded-full text-[11px]  xl:text-base border transition-all ${modoProductos === "vistos"
                ? "bg-orange-600/20 border-orange-500/40 text-orange-300"
                : "border-zinc-800 dark:border-zinc-600 text-zinc-800 dark:text-zinc-300 hover:border-zinc-600 hover:text-zinc-400"
                }`} onClick={() => setModoProductos("vistos")}>Vistos</button>
              <button className={`px-2.5 py-0.5 rounded-full text-[11px]  xl:text-base border transition-all ${modoProductos === "carrito"
                ? "bg-orange-600/20 border-orange-500/40 text-orange-300"
                : "border-zinc-800 dark:border-zinc-600 text-zinc-800 dark:text-zinc-300 hover:border-zinc-600 hover:text-zinc-400"
                }`} onClick={() => setModoProductos("carrito")}>Carrito</button>
              <button className={`px-2.5 py-0.5 rounded-full text-[11px] xl:text-base border transition-all ${modoProductos === "buscados"
                ? "bg-orange-600/30 border-orange-500/40 text-orange-300"
                : "border-zinc-800 dark:border-zinc-600 text-zinc-800 dark:text-zinc-300 hover:border-zinc-600 hover:text-zinc-400"
                }`} onClick={() => setModoProductos("buscados")}>Buscados</button>
            </div>
            <HBar items={dataMap[modoProductos]} fillClass="bg-gradient-to-r from-orange-700 to-yellow-600" />
          </Card>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 grid-rows-1 gap-3 mb-3">


          <Card title="Top productos">
            <table className="w-full text-xs">
              <thead>
                <tr className="dark:text-zinc-400 text-zinc-800 uppercase tracking-wider text-[12px] lg:text-base">
                  <th className="text-left pb-3 font-semibold">#</th>
                  <th className="text-left pb-3 font-semibold">Producto</th>
                  <th className="text-left pb-3 font-semibold">Categoría</th>
                  <th className="text-left pb-3 font-semibold">Busquedas</th>
                  <th className="text-left pb-3 font-semibold">Carrito</th>
                  <th className="text-left pb-3 font-semibold">Vistos</th>
                  <th className="text-left pb-3 font-semibold">Ventas</th>
                </tr>
              </thead>
              <tbody>
                {topScore.map((p, i) => (
                  <tr key={p.name} className="border-t border-zinc-800 lg:text-base">
                    <td className="py-2.5 text-zinc-900 dark:text-zinc-300 font-mono">{String(i + 1).padStart(2, "0")}</td>
                    <td className="py-2.5 text-zinc-900 dark:text-zinc-300 font-medium">{p.name}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${catBadge[p.categoria] || "bg-blue-800 text-gray-200"}`}>
                        {p.categoria}
                      </span>
                    </td>
                    <td className="py-2.5 text-left font-mono text-zinc-900 dark:text-zinc-300">{p.busquedas}</td>
                    <td className="py-2.5 text-left font-mono text-zinc-900 dark:text-zinc-300">{p.carrito}</td>
                    <td className="py-2.5 text-left font-mono text-zinc-900 dark:text-zinc-300">{p.views}</td>
                    <td className="py-2.5 text-left font-mono text-zinc-900 dark:text-zinc-300">{p.ventas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          {
            campaignStats && (

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">

                <KpiCard
                  label="Emails enviados"
                  value={campaignStats.totalSent}
                  color="blue"
                />

                <KpiCard
                  label="Emails abiertos"
                  value={campaignStats.totalOpens}
                  color="green"
                />

                <KpiCard
                  label="Clicks"
                  value={campaignStats.totalClicks}
                  color="amber"
                />

                <KpiCard
                  label="CTR"
                  value={`${campaignStats.clickRate}%`}
                  color="pink"
                />

              </div>
            )
          }
          {
            campaignStats && (

              <Card title="Campañas de Email">

                <table className="w-full text-xs">

                  <thead>

                    <tr className="dark:text-zinc-400 text-zinc-800 uppercase tracking-wider text-[12px] lg:text-base">

                      <th className="text-left pb-3 font-semibold">
                        Nombre
                      </th>

                      <th className="text-left pb-3 font-semibold">
                        Enviados
                      </th>

                      <th className="text-left pb-3 font-semibold">
                        Abiertos
                      </th>

                      <th className="text-left pb-3 font-semibold">
                        Clicks
                      </th>

                      <th className="text-left pb-3 font-semibold">
                        Open Rate
                      </th>

                      <th className="text-left pb-3 font-semibold">
                        CTR
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {campaignStats.campaigns.map((c) => {

                      const openRate =
                        c.sent > 0
                          ? ((c.opens / c.sent) * 100).toFixed(1)
                          : 0;

                      const clickRate =
                        c.sent > 0
                          ? ((c.clicks / c.sent) * 100).toFixed(1)
                          : 0;

                      return (

                        <tr
                          key={c.campaignId}
                          className="border-t border-zinc-800 lg:text-base"
                        >

                          <td className="py-2.5">
                            {c.campaignName}
                          </td>

                          <td className="py-2.5">
                            {c.sent}
                          </td>

                          <td className="py-2.5">
                            {c.opens}
                          </td>

                          <td className="py-2.5">
                            {c.clicks}
                          </td>

                          <td className="py-2.5 text-green-400">
                            {openRate}%
                          </td>

                          <td className="py-2.5 text-orange-400">
                            {clickRate}%
                          </td>

                        </tr>
                      );
                    })}

                  </tbody>

                </table>

              </Card>
            )
          }

        </div>


      </div>
    </div>
  );
}
