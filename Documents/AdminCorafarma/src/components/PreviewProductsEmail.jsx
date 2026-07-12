
import { formatoCOP } from "../utils/formato-cop"
import React from 'react'


export default function PreviewProductGrid ({ productos, accentColor, mostrarDescuento }) {
    if (!productos || productos.length === 0) return null

    // Igual que en el correo real: si es impar, agregamos una celda vacía
    // para que en mobile (2 columnas) no se rompa el layout
    const necesitaFiller = productos.length % 2 !== 0
    const items = necesitaFiller ? [...productos, null] : productos

    return (
        <div className="mt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Productos destacados
            </p>
            <div className="grid grid-cols-2 gap-3">
                {items.map((p, i) =>
                    p === null ? (
                        <div key={`filler-${i}`} aria-hidden="true" />
                    ) : (
                        <div key={p.id} className="overflow-hidden rounded-xl border border-slate-200">
                            <div className="relative">
                                {p.imagen?.url ? (
                                    <img src={p.imagen.url} alt={p.nombre} className="h-28 w-full object-cover" />
                                ) : (
                                    <div className="h-28 w-full bg-slate-100" />
                                )}
                                {mostrarDescuento && p.descuento > 0 && (
                                    <span
                                        className="absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-bold text-white"
                                        style={{ backgroundColor: accentColor }}
                                    >
                                        -{p.descuento}%
                                    </span>
                                )}
                            </div>
                            <div className="p-2.5">
                                <p className="truncate text-xs font-semibold text-slate-800">{p.nombre}</p>
                                <p className="text-sm font-light text-gray-400">{p.descripcioncorta}</p>
                                {mostrarDescuento && p.descuento > 0 ? (
                                    <div className="mt-1 flex items-center gap-1.5">
                                        <span className="text-xs font-bold" style={{ color: accentColor }}>
                                            ${formatoCOP(p.precio * (1 - p.descuento / 100))}
                                        </span>
                                        <span className="text-[10px] text-slate-400 line-through">
                                            ${formatoCOP(p.precio)}
                                        </span>
                                    </div>
                                ) : (
                                    <p className="mt-1 text-xs font-bold text-slate-700">
                                        ${formatoCOP(p.precio)}
                                    </p>
                                )}
                            </div>
                            <button className="w-full p-2 bg-red-600 text-white">
                                Ver oferta
                            </button>
                        </div>
                    )
                )}
            </div>
        </div>
    )
}