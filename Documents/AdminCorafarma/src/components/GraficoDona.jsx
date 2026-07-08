import React from 'react'
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from "recharts";

const GraficoDona = ({data}) => {

    const COLORS = ["#6366f1", "#a855f7", "#10b981", "#f97316", "#ec4899"];

    return (
        <div className="flex items-center gap-5">
            <div style={{ width: 120, height: 120 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="valor"
                            nameKey="name"
                            innerRadius={35}
                            outerRadius={50}
                            paddingAngle={2}
                        >
                            {data.map((entry, index) => (
                                <Cell key={index} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={{
                                background: "#18181b",
                                border: "1px solid #27272a",
                                borderRadius: "10px",
                                color: "#fff",
                                fontSize: "18px"
                            }}
                            formatter={(valor) => `$${valor.toLocaleString()}`}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Leyenda */}
            <div className="flex flex-col gap-2">
                {data.map((c, i) => (
                    <div key={c.name} className="flex items-center justify-center gap-2 text-xs">
                        <span
                            className="w-2 h-2 rounded-full"
                            style={{ background: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-gray-800 dark:text-gray-200 font-bold flex-1 md:text-base text-sm">{c.name}:</span>
                        <span className="text-white font-mono md:text-base text-sm text-center">
                            {c.porcentaje}% · ${c.valor.toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default GraficoDona