import { formatoCOP } from "../utils/formato-cop"

function AnnouncementProductCard({ producto, accentColor }) {
    return (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="relative">
                {producto.imagen?.url ? (
                    <img src={producto.imagen.url} alt={producto.nombre} className="h-24 w-full object-cover" />
                ) : (
                    <div className="h-24 w-full bg-slate-100" />
                )}

            </div>
            <div className="p-2">
                <p className="truncate text-sm font-semibold text-slate-800">{producto.nombre}</p>
                <p className="text-[11px] font-light text-gray-400 text-center">{producto.descripcioncorta}</p>

                <p className="text-sm font-bold" style={{ color: accentColor }}>${formatoCOP(producto.precio)}</p>

                <button className=" p-1 text-white text-sm rounded-md w-full" style={{ backgroundColor: accentColor }}>Ver Producto</button>
            </div>
        </div>
    )
}

export default function AnnouncementEmailPreview({
    design,
    content,
    buttonText,
    productos = [],
}) {
    const accentColor = design.accentColor || "#2563eb"
    const heading = design.heading || "Algo nuevo está por llegar."

    const necesitaFiller = productos.length % 2 !== 0
    const itemsGrid = necesitaFiller ? [...productos, null] : productos

    return (
        <div className="overflow-hidden rounded-xl bg-white text-slate-800 shadow">

            {/* ===== HEADER minimalista, acento arriba ===== */}
            <div className="border-t-4 px-6 pt-6 text-center" style={{ borderColor: accentColor }}>
                <p
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: accentColor }}
                >
                    Droguería Corafarma
                </p>
            </div>

            {/* ===== TÍTULO / ANUNCIO ===== */}
            <div className="px-6 pb-2 pt-3 text-center">
                <span
                    className="inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white"
                    style={{ backgroundColor: accentColor }}
                >
                    Novedad
                </span>
                <h2 className="mt-3 text-lg font-bold leading-tight text-slate-900">{heading}</h2>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                    {design.preheader || "Descubre lo nuevo que preparamos para ti."}
                </p>
            </div>

            {/* ===== HERO / IMAGEN PRINCIPAL ===== */}
            <div className="px-6 py-4">
                {design.heroImage ? (
                    <img
                        src={design.heroImage}
                        alt={design.heroImageAlt || "Lanzamiento"}
                        className="h-40 w-full rounded-xl object-cover"
                    />
                ) : (
                    <div className="flex h-40 w-full items-center justify-center rounded-xl bg-slate-100 text-xs text-slate-400">
                        Imagen del lanzamiento
                    </div>
                )}
            </div>

            {/* ===== MENSAJE ===== */}
            <div className="px-6 pb-2">
                <p className="whitespace-pre-line text-sm leading-6 text-slate-600">
                    {content || "Aquí aparecerá el mensaje de tu campaña."}
                </p>
            </div>

            {/* ===== CTA principal ===== */}
            {buttonText && (
                <div className="flex justify-center px-6 py-4">
                    <span
                        className="rounded-md px-5 py-2.5 text-xs font-bold text-white"
                        style={{ backgroundColor: accentColor }}
                    >
                        {buttonText}
                    </span>
                </div>
            )}

            {/* ===== TÍTULO GRID ===== */}
            <div className="px-6 pt-2 text-center">
                <p className="text-base font-bold text-slate-900">Lo nuevo</p>
                <p className="mt-1 text-xs text-slate-500">Conoce los productos que llegan esta temporada.</p>
            </div>

            {/* ===== GRID DE PRODUCTOS (sin descuento) ===== */}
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
                                <AnnouncementProductCard key={p.id} producto={p} accentColor={accentColor} />
                            )
                        )}
                    </div>
                )}
            </div>

            {/* ===== FRANJA DE ENVÍOS ===== */}
            <div className="px-6 pb-4 pt-4 text-center text-[10px] text-slate-500">
                🚚 Envíos rápidos y seguros · Solo realizamos envíos a{" "}
                <span className="font-bold" style={{ color: accentColor }}>Cajicá</span>, Cundinamarca.
            </div>

            {/* ===== FOOTER ===== */}
            <div className="p-5 text-center" style={{ backgroundColor: accentColor }}>
                <p className="text-sm font-bold text-white">CORAFARMA</p>
                <p className="text-[10px] text-white/80">Cuidando de los que más quieres.</p>
                <div className="mt-3 border-t border-white/25 pt-3 text-center text-[9px] text-white/70">
                    © 2026 CORAFARMA. Todos los derechos reservados.
                </div>
            </div>
        </div>
    )
}