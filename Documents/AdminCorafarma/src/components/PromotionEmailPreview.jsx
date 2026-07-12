import { formatoCOP } from "../utils/formato-cop"

function ProductCard({ producto, accentColor, mostrarDescuento }) {
    console.log(producto)
    const tieneDescuento = mostrarDescuento && producto.descuento > 0
    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="relative">
                {producto.imagen?.url ? (
                    <img src={producto.imagen.url} alt={producto.nombre} className="h-24 w-full object-cover" />
                ) : (
                    <div className="h-24 w-full bg-slate-100" />
                )}
                {tieneDescuento && (
                    <span
                        className="absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                        style={{ backgroundColor: accentColor }}
                    >
                        -{producto.descuento}%
                    </span>
                )}
            </div>
            <div className="p-2">
                <p className="truncate text-sm font-semibold text-slate-800">{producto.nombre}</p>
                <p className="text-[11px] font-light text-gray-400 text-center">{producto.descripcioncorta}</p>
                {tieneDescuento ? (
                    <div className="mt-1 flex flex-col items-center justify-center gap-1">
                        <span className="text-sm text-slate-400 font-bold line-through">
                            ${formatoCOP(producto.precio)}
                        </span>
                        <span className="text-sm font-bold" style={{ color: accentColor }}>
                            ${formatoCOP(producto.precio * (1 - producto.descuento / 100))}
                        </span>
                        
                    </div>
                ) : (
                    <p className="text-sm font-bold" style={{ color: accentColor }}>${formatoCOP(producto.precio)}</p>
                )}
                <button className="bg-red-600 p-1 text-white text-sm rounded-md w-full">Ver Oferta</button>
            </div>
        </div>
    )
}

export default function PromotionEmailPreview({
    design,
    content,
    buttonText,
    productos = [],
    mostrarDescuento = true,
}) {
    const accentColor = design.accentColor || "#e4032a"
    const heading = design.heading || "Ofertas que cuidan tu bienestar."

    // Igual que en el correo real: si es impar, agregamos una celda vacía
    const necesitaFiller = productos.length % 2 !== 0
    const itemsGrid = necesitaFiller ? [...productos, null] : productos

    return (
        <div className="overflow-hidden rounded-xl bg-white text-slate-800 shadow">

            {/* ===== HEADER ===== */}
            <div
                className="flex items-center justify-center gap-2 px-5 py-4"
                style={{ backgroundColor: accentColor }}
            >
                <span className="text-lg font-bold tracking-wide text-white">CORAFARMA</span>
            </div>

            {/* ===== HERO ===== */}
            <div className="grid grid-cols-5 gap-4 px-6 py-6">
                <div className="col-span-3">
                    <h2 className="mb-2 text-lg font-bold leading-tight text-slate-900">{heading}</h2>
                    <p className="mb-3 text-xs leading-5 text-slate-500">
                        {design.preheader || "Encuentra descuentos especiales en productos seleccionados para ti."}
                    </p>
                    <div className="mb-4 flex gap-3 text-[10px] text-slate-700">
                        <span className="flex flex-col items-start gap-1">
                            <span
                                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                            >%</span>
                            Precios bajos
                        </span>
                        <span className="flex flex-col items-start gap-1">
                            <span
                                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                            >%</span>
                            Descuentos
                        </span>
                        <span className="flex flex-col items-start gap-1">
                            <span
                                className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                                style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                            >✓</span>
                            Calidad
                        </span>
                    </div>
                    {buttonText && (
                        <span
                            className="inline-block rounded-md px-4 py-2 text-xs font-bold text-white"
                            style={{ backgroundColor: accentColor }}
                        >
                            {buttonText}
                        </span>
                    )}
                </div>
                <div className="col-span-2">
                    {design.heroImage ? (
                        <img
                            src={design.heroImage}
                            alt={design.heroImageAlt || "Banner"}
                            className="h-full w-full rounded-lg object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center rounded-lg bg-slate-100 text-[10px] text-slate-400">
                            Imagen banner
                        </div>
                    )}
                </div>
            </div>

            {/* ===== TÍTULO OFERTAS DESTACADAS ===== */}
            <div className="px-6 text-center">
                <p className="text-base font-bold text-slate-900">Ofertas destacadas</p>
                <p className="mt-1 text-xs text-slate-500">
                    {content || "Aprovecha descuentos especiales por tiempo limitado."}
                </p>
            </div>

            {/* ===== GRID DE PRODUCTOS ===== */}
            <div className="px-6 pb-2 pt-4">
                {productos.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                        Selecciona productos para verlos aquí
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                        {itemsGrid.map((p, i) =>
                            p === null ? (
                                <div key={`filler-${i}`} aria-hidden="true" />
                            ) : (
                                <ProductCard
                                    key={p.id}
                                    producto={p}
                                    accentColor={accentColor}
                                    mostrarDescuento={mostrarDescuento}
                                />
                            )
                        )}
                    </div>
                )}
            </div>
            {/* ===== POR QUÉ ELEGIR CORAFARMA ===== */}
            <div className="mx-6 mb-5 rounded-lg bg-slate-50 p-4">
                <p className="text-center text-sm font-bold text-slate-900">
                    ¿Por qué elegir <span style={{ color: accentColor }}>CORAFARMA</span>?
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                        { icon: "$", title: "Precios bajos", desc: "Ofertas reales todos los días." },
                        { icon: "%", title: "Descuentos", desc: "Promociones por tiempo limitado." },
                        { icon: "✓", title: "Calidad", desc: "Lo mejor para tu familia." },
                    ].map((item) => (
                        <div key={item.title} className="text-center">
                            <span
                                className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold"
                                style={{ borderColor: accentColor, color: accentColor }}
                            >
                                {item.icon}
                            </span>
                            <p className="text-[11px] font-bold text-slate-800">{item.title}</p>
                            <p className="mt-0.5 text-[10px] text-slate-500">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* ===== BANNER TIEMPO LIMITADO ===== */}
            <div className="mx-6 mb-5 flex items-center justify-between rounded-lg p-4" style={{ backgroundColor: accentColor }}>
                <div>
                    <p className="text-xs font-bold text-white">Ofertas por tiempo limitado</p>
                    <p className="mt-0.5 text-[10px] text-white/80">No te pierdas nuestros descuentos. ¡Ahorra hoy!</p>
                </div>
                <span className="whitespace-nowrap rounded-full bg-white px-3 py-1.5 text-[10px] font-bold" style={{ color: accentColor }}>
                    VER MÁS OFERTAS
                </span>
            </div>

            {/* ===== FRANJA DE ENVÍOS ===== */}
            <div className="px-6 pb-4 text-center text-[10px] text-slate-500">
                🚚 Envíos rápidos y seguros · Solo realizamos envíos a{" "}
                <span className="font-bold" style={{ color: accentColor }}>Cajicá</span>, Cundinamarca.
            </div>

            {/* ===== FOOTER ===== */}
            <div className="p-5 text-white" style={{ backgroundColor: accentColor }}>
                <p className="text-sm font-bold">CORAFARMA</p>
                <p className="text-[10px] text-white/80">Cuidando de los que más quieres.</p>
                <div className="mt-3 border-t border-white/25 pt-3 text-center text-[9px] text-white/70">
                    © 2026 CORAFARMA. Todos los derechos reservados.
                </div>
            </div>
        </div>
    )
}   