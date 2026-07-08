import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export const getUsuariosPorMes = async () => {
  try {
    const snap = await getDocs(collection(db, "users"));
    const usuarios = snap.docs.map(doc => doc.data());

    const meses = new Array(12).fill(0);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11

    usuarios.forEach(user => {
      if (!user.createdAt) return;

      const fecha = user.createdAt.toDate();
      console.log("Fecha de creación:", fecha);

      // 🔹 Solo este año
      if (fecha.getFullYear() !== currentYear) return;

      const mes = fecha.getMonth();

      // 🔹 Solo hasta el mes actual
      if (mes > currentMonth) return;

      meses[mes]++;
    });

    return meses;

  } catch (error) {
    console.error("Error usuarios por mes:", error);
    return new Array(12).fill(0);
  }
};