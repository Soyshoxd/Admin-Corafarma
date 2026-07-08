import { useEffect, useState } from "react";
import {
    AreaChart as ReAreaChart,
    Area,
    XAxis,
    Tooltip,
    ResponsiveContainer
} from "recharts";

export default function AreaChart({ data , color = "#6366f1", dataKey="usuarios" }) {
    // 👇 adaptamos tu array [5200, 6100...] a formato recharts
    const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    const chartData = data.map((val, i) => ({
        name: MESES[i],
        [dataKey]: val,
    }));

    const gradientId = `ag-${color}`;

    return (
        <div style={{ width: "100%", height: 130 }}>
            <ResponsiveContainer>
                <ReAreaChart data={chartData}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
                            <stop offset="100%" stopColor={color} stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    <XAxis dataKey="name" hide />

                    <Tooltip
                        contentStyle={{
                            background: "#18181b",
                            border: "1px solid #27272a",
                            borderRadius: "10px",
                            color: "#fff",
                        }}
                    />

                    <Area
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={2.5}
                        fill={`url(#${gradientId})`}
                        dot={{ r: 3 }}
                    />
                </ReAreaChart>
            </ResponsiveContainer>
        </div>
    );
}
