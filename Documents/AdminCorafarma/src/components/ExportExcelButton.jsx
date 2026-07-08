export function ExportExcelButton({ onClick, disabled = false, label = "Exportar a Excel" }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`bg-emerald-600 text-white font-bold px-5 py-2 rounded transition-colors ${disabled
                ? "opacity-60 cursor-not-allowed"
                : "hover:bg-emerald-700 cursor-pointer"
                }`}
        >
            {label}
        </button>
    );
}

