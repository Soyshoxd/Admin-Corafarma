import ExcelJS from "exceljs";

const CHART_WIDTH = 720;
const CHART_HEIGHT = 360;

function fileDate(date = new Date()) {
    return date.toISOString().slice(0, 10);
}

function downloadWorkbook(buffer, fileName) {
    const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

function escapeXml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getNumericValue(item) {
    return Number(item.value ?? item.val ?? item.ventas ?? item.total ?? item.ingresos ?? item.usuarios ?? 0);
}

function svgToPngBase64(svg) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);

        image.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = CHART_WIDTH;
            canvas.height = CHART_HEIGHT;

            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, CHART_WIDTH, CHART_HEIGHT);
            ctx.drawImage(image, 0, 0);
            URL.revokeObjectURL(url);

            resolve(canvas.toDataURL("image/png").split(",")[1]);
        };

        image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error("No se pudo generar la grafica para Excel."));
        };

        image.src = url;
    });
}

function buildLineChartSvg({ title, labels, values, color = "#2563eb" }) {
    const padding = { top: 54, right: 28, bottom: 64, left: 72 };
    const plotWidth = CHART_WIDTH - padding.left - padding.right;
    const plotHeight = CHART_HEIGHT - padding.top - padding.bottom;
    const max = Math.max(...values, 1);
    const stepX = values.length > 1 ? plotWidth / (values.length - 1) : plotWidth;
    const points = values.map((value, index) => {
        const x = padding.left + index * stepX;
        const y = padding.top + plotHeight - (Number(value || 0) / max) * plotHeight;
        return { x, y, value };
    });
    const polyline = points.map((point) => `${point.x},${point.y}`).join(" ");

    return `
        <svg xmlns="http://www.w3.org/2000/svg" width="${CHART_WIDTH}" height="${CHART_HEIGHT}" viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}">
            <rect width="100%" height="100%" fill="#ffffff"/>
            <text x="28" y="34" font-family="Arial" font-size="22" font-weight="700" fill="#111827">${escapeXml(title)}</text>
            <line x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + plotHeight}" stroke="#d1d5db"/>
            <line x1="${padding.left}" y1="${padding.top + plotHeight}" x2="${padding.left + plotWidth}" y2="${padding.top + plotHeight}" stroke="#d1d5db"/>
            <polyline points="${polyline}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            ${points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="5" fill="${color}"/>`).join("")}
            ${labels.map((label, index) => {
                const x = padding.left + index * stepX;
                return `<text x="${x}" y="${CHART_HEIGHT - 26}" text-anchor="middle" font-family="Arial" font-size="12" fill="#4b5563">${escapeXml(label)}</text>`;
            }).join("")}
            <text x="${padding.left - 12}" y="${padding.top + 4}" text-anchor="end" font-family="Arial" font-size="12" fill="#4b5563">${max.toLocaleString("es-CO")}</text>
            <text x="${padding.left - 12}" y="${padding.top + plotHeight}" text-anchor="end" font-family="Arial" font-size="12" fill="#4b5563">0</text>
        </svg>
    `;
}

function buildBarChartSvg({ title, data, labelKey = "name", color = "#16a34a" }) {
    const items = data.slice(0, 10);
    const padding = { top: 54, right: 32, bottom: 42, left: 170 };
    const plotWidth = CHART_WIDTH - padding.left - padding.right;
    const rowHeight = Math.min(26, (CHART_HEIGHT - padding.top - padding.bottom) / Math.max(items.length, 1));
    const max = Math.max(...items.map(getNumericValue), 1);

    return `
        <svg xmlns="http://www.w3.org/2000/svg" width="${CHART_WIDTH}" height="${CHART_HEIGHT}" viewBox="0 0 ${CHART_WIDTH} ${CHART_HEIGHT}">
            <rect width="100%" height="100%" fill="#ffffff"/>
            <text x="28" y="34" font-family="Arial" font-size="22" font-weight="700" fill="#111827">${escapeXml(title)}</text>
            ${items.map((item, index) => {
                const value = getNumericValue(item);
                const y = padding.top + index * (rowHeight + 5);
                const width = Math.max((value / max) * plotWidth, 2);
                const label = item[labelKey] || item.label || item.categoria || item.nombre || "Sin nombre";
                return `
                    <text x="${padding.left - 12}" y="${y + rowHeight - 8}" text-anchor="end" font-family="Arial" font-size="12" fill="#374151">${escapeXml(label).slice(0, 28)}</text>
                    <rect x="${padding.left}" y="${y}" width="${width}" height="${rowHeight}" rx="4" fill="${color}"/>
                    <text x="${padding.left + width + 8}" y="${y + rowHeight - 8}" font-family="Arial" font-size="12" fill="#111827">${value.toLocaleString("es-CO")}</text>
                `;
            }).join("")}
        </svg>
    `;
}

function styleWorksheet(worksheet) {
    worksheet.views = [{ state: "frozen", ySplit: 2 }];
    worksheet.getRow(1).font = { bold: true, size: 16, color: { argb: "FFFFFFFF" } };
    worksheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF111827" } };
    worksheet.getRow(2).font = { bold: true, color: { argb: "FFFFFFFF" } };
    worksheet.getRow(2).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4B5563" } };
}

function addDataSheet(workbook, { name, title, columns, rows, chart }) {
    const worksheet = workbook.addWorksheet(name);
    worksheet.addRow([title]);
    worksheet.mergeCells(1, 1, 1, Math.max(columns.length, 1));
    worksheet.addRow(columns.map((column) => column.header));

    rows.forEach((row, rowIndex) => {
        worksheet.addRow(columns.map((column) => {
            return typeof column.value === "function" ? column.value(row, rowIndex) : row[column.value];
        }));
    });

    worksheet.columns = columns.map((column) => ({ width: column.width || 20 }));
    styleWorksheet(worksheet);

    if (chart) {
        worksheet.addImage(chart.imageId, {
            tl: { col: Math.max(columns.length + 1, 5), row: 1 },
            ext: { width: CHART_WIDTH, height: CHART_HEIGHT },
        });
    }

    return worksheet;
}

export async function exportStatisticsExcel({
    meses,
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
}) {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Admin Corafarma";
    workbook.created = new Date();

    const ingresosRows = ingresosPorMes.map((ingresos, index) => ({ mes: meses[index], ingresos }));
    const usuariosRows = usuariosPorMes.map((usuarios, index) => ({ mes: meses[index], usuarios }));
    const categoriasRows = categorias.map((categoria) => ({
        categoria: categoria.name || categoria.label || categoria.categoria || categoria.nombre || "Sin categoria",
        valor: getNumericValue(categoria),
    }));

    const charts = await Promise.all([
        svgToPngBase64(buildLineChartSvg({
            title: "Ingresos por mes",
            labels: ingresosRows.map((row) => row.mes),
            values: ingresosRows.map((row) => row.ingresos),
            color: "#2563eb",
        })),
        svgToPngBase64(buildLineChartSvg({
            title: "Usuarios por mes",
            labels: usuariosRows.map((row) => row.mes),
            values: usuariosRows.map((row) => row.usuarios),
            color: "#059669",
        })),
        svgToPngBase64(buildBarChartSvg({
            title: "Top productos por ventas",
            data: topProductos.map((producto) => ({ ...producto, value: producto.ventas })),
            color: "#ea580c",
        })),
        svgToPngBase64(buildBarChartSvg({
            title: "Ventas por categoria",
            data: categoriasRows,
            labelKey: "categoria",
            color: "#7c3aed",
        })),
        svgToPngBase64(buildBarChartSvg({
            title: "Campanas de email",
            data: campaignStats?.campaigns?.map((campaign) => ({
                name: campaign.campaignName,
                value: campaign.clicks,
            })) || [],
            color: "#db2777",
        })),
    ]);

    const imageIds = charts.map((base64) => workbook.addImage({
        base64: `data:image/png;base64,${base64}`,
        extension: "png",
    }));

    addDataSheet(workbook, {
        name: "KPIs",
        title: "Metricas principales",
        rows: kpis,
        columns: [
            { header: "Metrica", value: "label", width: 28 },
            { header: "Valor", value: "value", width: 18 },
        ],
    });

    addDataSheet(workbook, {
        name: "Ingresos",
        title: "Ingresos por mes",
        rows: ingresosRows,
        columns: [
            { header: "Mes", value: "mes", width: 14 },
            { header: "Ingresos", value: "ingresos", width: 18 },
        ],
        chart: { imageId: imageIds[0] },
    });

    addDataSheet(workbook, {
        name: "Usuarios",
        title: "Usuarios por mes",
        rows: usuariosRows,
        columns: [
            { header: "Mes", value: "mes", width: 14 },
            { header: "Usuarios", value: "usuarios", width: 18 },
        ],
        chart: { imageId: imageIds[1] },
    });

    addDataSheet(workbook, {
        name: "Categorias",
        title: "Ventas por categoria",
        rows: categoriasRows,
        columns: [
            { header: "Categoria", value: "categoria", width: 26 },
            { header: "Valor", value: "valor", width: 16 },
        ],
        chart: { imageId: imageIds[3] },
    });

    addDataSheet(workbook, {
        name: "Productos",
        title: "Top productos",
        rows: topScore,
        columns: [
            { header: "#", value: (_producto, index) => index + 1, width: 8 },
            { header: "Producto", value: "name", width: 34 },
            { header: "Categoria", value: "categoria", width: 22 },
            { header: "Busquedas", value: "busquedas", width: 14 },
            { header: "Carrito", value: "carrito", width: 14 },
            { header: "Vistos", value: "views", width: 14 },
            { header: "Ventas", value: "ventas", width: 14 },
        ],
        chart: { imageId: imageIds[2] },
    });

    addDataSheet(workbook, {
        name: "Interacciones",
        title: "Productos por interaccion",
        rows: [
            ...topProductos.map((item) => ({ tipo: "Ventas", producto: item.name, valor: item.ventas })),
            ...masVistos.map((item) => ({ tipo: "Vistos", producto: item.name, valor: item.val })),
            ...masCarrito.map((item) => ({ tipo: "Carrito", producto: item.name, valor: item.val })),
            ...masBuscados.map((item) => ({ tipo: "Busquedas", producto: item.name, valor: item.val })),
        ],
        columns: [
            { header: "Tipo", value: "tipo", width: 16 },
            { header: "Producto", value: "producto", width: 34 },
            { header: "Valor", value: "valor", width: 14 },
        ],
    });

    addDataSheet(workbook, {
        name: "Emails",
        title: "Campanas de email",
        rows: campaignStats?.campaigns || [],
        columns: [
            { header: "Nombre", value: "campaignName", width: 34 },
            { header: "Enviados", value: "sent", width: 14 },
            { header: "Abiertos", value: "opens", width: 14 },
            { header: "Clicks", value: "clicks", width: 14 },
            { header: "Open Rate", value: (campaign) => campaign.sent > 0 ? `${((campaign.opens / campaign.sent) * 100).toFixed(1)}%` : "0%", width: 14 },
            { header: "CTR", value: (campaign) => campaign.sent > 0 ? `${((campaign.clicks / campaign.sent) * 100).toFixed(1)}%` : "0%", width: 14 },
        ],
        chart: { imageId: imageIds[4] },
    });

    const buffer = await workbook.xlsx.writeBuffer();
    downloadWorkbook(buffer, `estadisticas-tienda-${fileDate()}.xlsx`);
}
