import React, { useRef } from 'react';

export default function InputDescuento({ value, onChange }) {
  const inputRef = useRef(null);

  const handleChange = (e) => {
    const input = inputRef.current;
    const raw = e.target.value;

    // solo números
    const limpio = raw.replace(/\D/g, '');
    let numero = limpio === '' ? 0 : Number(limpio);

    // limitar 0 - 100
    if (numero > 100) numero = 100;

    const prevPos = input.selectionStart;
    const formateado = `${numero}%`;

    // 👉 number real
    onChange(numero);

    requestAnimationFrame(() => {
      input.value = formateado;
      const diff = formateado.length - raw.length;
      const nuevaPos = Math.max(prevPos + diff, 0);
      input.setSelectionRange(nuevaPos, nuevaPos);
    });
  };

  return (
    <input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      value={value ? `${value}%` : ''}
      onChange={handleChange}
      className="p-2 border rounded w-full bg-gray-300 text-black"
      placeholder="Ej: 15%"
    />
  );
}
