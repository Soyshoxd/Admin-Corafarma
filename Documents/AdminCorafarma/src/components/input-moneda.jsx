import React, { useState, useRef } from 'react';

export default function InputMoneda({ onChange, value }) {
  const inputRef = useRef(null);

  const formatear = (valor) => {
    const limpio = valor.replace(/\D/g, '');
    const numero = parseInt(limpio, 10);
    if (isNaN(numero)) return '';
    return new Intl.NumberFormat('es-CO').format(numero);
  };

  const desformatear = (valor) => valor.replace(/\D/g, '');

  const handleChange = (e) => {
    const input = inputRef.current;
    const raw = e.target.value;
    const soloNumeros = desformatear(raw);

    const numero = soloNumeros === '' ? 0 : Number(soloNumeros);

    const prevPos = input.selectionStart;
    const formateado = formatear(soloNumeros);

    onChange(numero); // ✅ NUMBER real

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
      inputMode="numeric"
      type="text"
      defaultValue={formatear(value?.toString() || '')}
      onChange={handleChange}
      className="p-2 border rounded w-full bg-gray-300 text-black"
      placeholder="Ej: 1.000.000"
    />
  );
}
