import { useEffect, useState } from "react"

function buildCategoriasTree(categoriasFlat) {
    const padres = categoriasFlat
        .filter(c => c.nivel === 0)
        .map(c => ({ ...c, subcategorias: [] }))

    padres.forEach(padre => {
        padre.subcategorias = categoriasFlat.filter(
            sub => sub.nivel === 1 && sub.parentId === padre.id
        )
    })

    return padres
}


export default function CategoriasMultiSelect({ categorias, value, onChange }) {
    const categoriasTree = buildCategoriasTree(categorias)

    const [categoriasSel, setCategoriasSel] = useState([])
    const [subcategoriasSel, setSubcategoriasSel] = useState([])

    useEffect(() => {
        setCategoriasSel(value.categoriaIds || [])
        setSubcategoriasSel(value.subcategoriaIds || [])
    }, [value])

    const toggleCategoria = (id) => {
        let nuevas = categoriasSel.includes(id)
            ? categoriasSel.filter(c => c !== id)
            : [...categoriasSel, id]

        // eliminar subcategorías que ya no pertenecen
        const subsValidas = categoriasTree
            .filter(c => nuevas.includes(c.id))
            .flatMap(c => c.subcategorias?.map(s => s.id) || [])

        const nuevasSubs = subcategoriasSel.filter(s => subsValidas.includes(s))

        onChange({
            categoriaIds: nuevas,
            subcategoriaIds: nuevasSubs
        })
    }

    const toggleSubcategoria = (id) => {
        const nuevas = subcategoriasSel.includes(id)
            ? subcategoriasSel.filter(s => s !== id)
            : [...subcategoriasSel, id]

        onChange({
            categoriaIds: categoriasSel,
            subcategoriaIds: nuevas
        })
    }

    const subcategoriasDisponibles = categoriasTree
        .filter(c => categoriasSel.includes(c.id))
        .flatMap(c => c.subcategorias || [])

    return (
        <div className="space-y-4">
            {/* Categorías */}
            <div>
                <p className="font-semibold mb-1 text-white">Categorías</p>
                <div className="flex flex-wrap gap-2">
                    {categoriasTree.map(cat => (
                        <button
                            type="button"
                            key={cat.id}
                            onClick={() => toggleCategoria(cat.id)}
                            className={`px-3 py-1 rounded-full border text-sm transition
                ${categoriasSel.includes(cat.id)
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-black'}
              `}
                        >
                            {cat.nombre}
                        </button>
                    ))}
                </div>
            </div>

            {/* Subcategorías */}
            {categoriasSel.length > 0 && subcategoriasDisponibles.length > 0 && (
                <div>
                    <p className="font-semibold mb-1 text-white">Subcategorías</p>
                    <div className="flex flex-wrap gap-2">
                        {subcategoriasDisponibles.map(sub => (
                            <button
                                type="button"
                                key={sub.id}
                                onClick={() => toggleSubcategoria(sub.id)}
                                className={`px-3 py-1 rounded-full border text-sm transition
                  ${subcategoriasSel.includes(sub.id)
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-200 text-black'}
                `}
                            >
                                {sub.nombre}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
