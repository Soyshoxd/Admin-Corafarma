import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export const getCategorias = async () => {

    // traemos pedidos de la db
    const snap = await getDocs(collection(db, "orders"));
    const pedidos = snap.docs.map(doc => doc.data());

    const categoriasMap = {};

    pedidos.forEach(p => {
        if (p.status !== "Entregado") return;

        p.items?.forEach(item => {
            const categorias = item.categoriaIds || ["Otros"];
            const total = Number(item.precio || 0) * Number(item.cantidad || 1);

            const valorPorCategoria = total / categorias.length;

            categorias.forEach(cat => {
                if (!categoriasMap[cat]) {
                    categoriasMap[cat] = 0;
                }

                categoriasMap[cat] += valorPorCategoria;
            });
        });
    });

    const total = Object.values(categoriasMap).reduce((acc, val) => acc + val, 0);
    return Object.entries(categoriasMap).map(([name, valor]) => ({
        name,
        valor,
        porcentaje: total > 0 ? ((valor / total) * 100).toFixed(2) : 0,
    }));


}