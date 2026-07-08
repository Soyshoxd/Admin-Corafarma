import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export const getIngresosPorMes = async () => {
  try {
    const snap = await getDocs(collection(db, "orders"));
    const pedidos = snap.docs.map(doc => doc.data());

    const meses = new Array(12).fill(0);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    pedidos.forEach(p => {
      if (p.status !== "Entregado") return;
      if (!p.createdAt) return;

      const fecha = p.createdAt.toDate();

      // 🔹 Solo este año
      if (fecha.getFullYear() !== currentYear) return;

      const mes = fecha.getMonth();

      // 🔹 Solo hasta el mes actual
      if (mes > currentMonth) return;

      meses[mes] += Number(p.total || 0);
    });

    return meses;

  } catch (error) {
    console.error("Error ingresos por mes:", error);
    return new Array(12).fill(0);
  }
};