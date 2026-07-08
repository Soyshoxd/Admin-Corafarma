import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export const getKpis = async () => {

    try {
        const pedidosSnapAll = await getDocs(collection(db, "orders"));
        const totalPedidos = pedidosSnapAll.size;

        const pedidosQuery = query(
            collection(db, "orders"),
            where("status", "==", "Entregado")
        );

        const pedidosSnap = await getDocs(pedidosQuery);
        const pedidosCompletadosList = pedidosSnap.docs.map(doc => doc.data());

        const ingresos = pedidosCompletadosList.reduce(
            (acc, p) => acc + (p.total || 0),
            0
        );
        const conversion = totalPedidos > 0
            ? ((pedidosCompletadosList.length / totalPedidos) * 100).toFixed(2)
            : 0;

        const pedidosCompletados = pedidosCompletadosList.length;

        // 🔹 Traer usuarios
        const usuariosSnap = await getDocs(collection(db, "users"));
        const usuarios = usuariosSnap.docs.map(doc => doc.data());
        console.log("Usuarios:", usuarios);


        const usuariosActivos = usuarios.length;



        return {
            ingresos,
            usuariosActivos,
            pedidosCompletados,
            pedidosCompletadosList,
            conversion,
        };

    } catch (error) {
        console.error("Error KPIs:", error);
        return null;
    }
};