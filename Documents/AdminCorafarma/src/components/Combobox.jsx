'use client'
import { useState } from 'react';
import { Combobox } from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/20/solid';

export default function CategoriasCombobox({ categorias, categoriaId, subcategoriaId, onChange }) {
    const [query, setQuery] = useState('');

    // Filtrado jerárquico y búsqueda
    const filtered = query === ''
        ? categorias
        : categorias.filter(c => c.nombre.toLowerCase().includes(query.toLowerCase()));

    return (
        <Combobox
            value={{ categoriaId, subcategoriaId }}
            onChange={(selection) => {
                if (selection.nivel === 0) {
                    // Solo padre
                    onChange({ categoriaId: selection.id, subcategoriaId: null });
                } else {
                    // Hijo
                    onChange({ categoriaId: selection.parentId, subcategoriaId: selection.id });
                }
            }}
        >
            <div className="relative mt-1 w-full">
                <Combobox.Input
                    className="w-full border border-gray-300 rounded-md p-2"
                    placeholder="Selecciona una categoría"
                    onChange={(e) => setQuery(e.target.value)}
                    displayValue={() => {
                        const padre = categorias.find(c => c.id === categoriaId);
                        if (!subcategoriaId) return padre?.nombre || '';
                        const hijo = categorias.find(c => c.id === subcategoriaId);
                        return `${padre?.nombre} > ${hijo?.nombre}`;
                    }}
                />
                <Combobox.Button className="absolute inset-y-0 right-0 flex items-center pr-2">
                    <ChevronUpDownIcon className="h-5 w-5 text-gray-800 dark:text-white" />
                </Combobox.Button>

                <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white dark:bg-gray-600 py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {categorias
                        .filter(c => c.nivel === 0)
                        .map(padre => (
                            <div key={padre.id}>
                                {/* Padre */}
                                <Combobox.Option
                                    key={padre.id}
                                    value={padre}
                                    className={({ active }) =>
                                        `cursor-pointer select-none relative p-2 font-semibold ${active ? 'bg-blue-500 text-white' : 'text-gray-900 dark:text-white'}`
                                    }
                                >
                                    {({ selected }) => (
                                        <>
                                            {padre.nombre}
                                            {selected && <CheckIcon className="absolute inset-y-0 left-0 flex items-center pl-2 h-5 w-5 text-blue-600" />}
                                        </>
                                    )}
                                </Combobox.Option>

                                {/* Hijos */}
                                {categorias
                                    .filter(c => c.nivel === 1 && c.parentId === padre.id)
                                    .map(hijo => (
                                        <Combobox.Option
                                            key={hijo.id}
                                            value={hijo}
                                            className={({ active }) =>
                                                `cursor-pointer select-none relative p-2 pl-6 ${active ? 'bg-blue-300 text-black dark:text-gray-200' : 'text-gray-700 dark:text-gray-300'}`
                                            }
                                        >
                                            {({ selected }) => (
                                                <>
                                                    {hijo.nombre}
                                                    {selected && <CheckIcon className="absolute inset-y-0 left-0 flex items-center pl-2 h-5 w-5 text-blue-600" />}
                                                </>
                                            )}
                                        </Combobox.Option>
                                    ))}
                            </div>
                        ))}
                </Combobox.Options>
            </div>
        </Combobox>
    );
}
