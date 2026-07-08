import * as XLSX from "xlsx";

const DEFAULT_SHEET_NAME = "Datos";

function formatDateForFile(date = new Date()) {
    return date.toISOString().slice(0, 10);
}

function sanitizeSheetName(name) {
    return String(name || DEFAULT_SHEET_NAME)
        .replace(/[:\\/?*[\]]/g, " ")
        .slice(0, 31)
        .trim() || DEFAULT_SHEET_NAME;
}

function normalizeCellValue(value) {
    if (value == null) return "";
    if (typeof value?.toDate === "function") return value.toDate().toLocaleString("es-CO");
    if (value instanceof Date) return value.toLocaleString("es-CO");
    if (Array.isArray(value)) return value.join(" / ");
    if (typeof value === "boolean") return value ? "Si" : "No";
    if (typeof value === "object") return JSON.stringify(value);
    return value;
}

function buildRows(data, columns) {
    return data.map((item, index) => {
        return columns.reduce((row, column) => {
            const value = typeof column.value === "function"
                ? column.value(item, index)
                : item[column.value || column.key];

            row[column.header] = normalizeCellValue(value);
            return row;
        }, {});
    });
}

function applyColumnWidths(sheet, columns, rows) {
    sheet["!cols"] = columns.map((column) => {
        const headerLength = String(column.header).length;
        const maxValueLength = rows.reduce((max, row) => {
            return Math.max(max, String(row[column.header] ?? "").length);
        }, headerLength);

        return { wch: Math.min(Math.max(maxValueLength + 2, 12), 45) };
    });
}

export function exportToExcel({ fileName, sheets }) {
    const workbook = XLSX.utils.book_new();

    sheets.forEach((sheetConfig) => {
        const rows = buildRows(sheetConfig.data || [], sheetConfig.columns || []);
        const worksheet = XLSX.utils.json_to_sheet(rows);

        applyColumnWidths(worksheet, sheetConfig.columns || [], rows);
        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            sanitizeSheetName(sheetConfig.name)
        );
    });

    XLSX.writeFile(workbook, `${fileName}-${formatDateForFile()}.xlsx`);
}

