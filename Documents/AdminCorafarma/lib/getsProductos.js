import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebase-server";

export const getProductosVentas = async () => {
    const snap = await getDocs(collection(db, "orders"));
    const pedidos = snap.docs.map(doc => doc.data());

    const productosMap = {};

    pedidos.forEach(p => {
        if (p.status !== "Entregado") return;

        p.items?.forEach(item => {
            const name = item.nombre || "Producto sin nombre";

            if (!productosMap[name]) {
                productosMap[name] = {
                    name,
                    ventas: 0,
                    ingresos: 0,
                    categoria: item.categoriaIds ? item.categoriaIds[0] : "Otros"
                };
            }

            productosMap[name].ventas += Number(item.cantidad || 0);
            productosMap[name].ingresos += Number(item.precio || 0) * Number(item.cantidad || 0);
        });
    });
    return Object.values(productosMap).sort((a, b) => b.ventas - a.ventas)
    .slice(0,5);
}

export const getProductosMasVistos = async () =>{
    const snap = await getDocs(collection(db, "productos"));
    const productos = snap.docs.map(doc => doc.data());
    return productos.map(p => ({
        name: p.nombre || "Producto sin nombre",
        val: p.stats?.views || 0,
    }))

    .sort((a, b) => b.val - a.val)
    .slice(0,5);
}


export const getProductosCarrito = async () => {
    const snap = await getDocs(collection(db, "productos"));
    const productos = snap.docs.map(doc => doc.data());

    return productos.map(p => ({
        name: p.nombre || "Producto sin nombre",
        val: p.stats?.cartAdds || 0,
    }))
    .sort((a, b) => b.val - a.val)
    .slice(0,5);
}

export const getProductosBuscados = async () => {
    
    const snap = await getDocs(collection(db, "productos"));
    const productos = snap.docs.map(doc => doc.data());
    return productos.map(p => ({
        name: p.nombre || "Producto sin nombre",
        val: p.stats?.searchCount || 0,
    }))
    .sort((a, b) => b.val - a.val)
    .slice(0,5);
}



export const getTopProductosScore = async () => {
  try {
    // 🔹 Traer productos
    const snap = await getDocs(collection(db, "productos"));
    const productos = snap.docs.map(doc => doc.data());

    // 🔹 Máximos para normalizar
    const maxViews = Math.max(...productos.map(p => p.stats?.views || 0), 1);
    const maxCart = Math.max(...productos.map(p => p.stats?.cartAdds || 0), 1);
    const maxSearch = Math.max(...productos.map(p => p.stats?.searchCount || 0), 1);

    // 🔹 Map base
    const productosMap = productos.map(p => ({
      name: p.nombre || "Producto sin nombre",
      views: p.stats?.views || 0,
      carrito: p.stats?.cartAdds || 0,
      busquedas: p.stats?.searchCount || 0,
      ventas: 0, // lo llenamos luego
      categoria: p.categoriaIds ? p.categoriaIds[0] : "Otros"
    }));

    // 🔹 Traer ventas desde pedidos
    const pedidosSnap = await getDocs(collection(db, "orders"));
    const pedidos = pedidosSnap.docs.map(doc => doc.data());

    pedidos.forEach(p => {
      if (p.status !== "Entregado") return;

      p.items?.forEach(item => {
        const prod = productosMap.find(pr => pr.name === item.nombre);
        if (prod) {
          prod.ventas += item.cantidad;
        }
      });
    });

    const maxVentas = Math.max(...productosMap.map(p => p.ventas), 1);

    // 🔹 PESOS
    const PESOS = {
      ventas: 0.4,
      carrito: 0.3,
      views: 0.2,
      busquedas: 0.1
    };

    // 🔹 Score final
    const resultado = productosMap.map(p => {
      const score =
        (p.ventas / maxVentas) * PESOS.ventas +
        (p.carrito / maxCart) * PESOS.carrito +
        (p.views / maxViews) * PESOS.views +
        (p.busquedas / maxSearch) * PESOS.busquedas;

      return {
        ...p,
        score
      };
    });

    return resultado
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

  } catch (error) {
    console.error("Error top productos score:", error);
    return [];
  }
};