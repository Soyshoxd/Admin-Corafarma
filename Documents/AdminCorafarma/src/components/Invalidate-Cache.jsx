import { toast } from 'sonner';

export function InvalidateCacheButton({collection,label}) {

  const invalidateCache = async () => {
    try {
      const response = await fetch(
        'https://tienda-corafarma.vercel.app/api/cache/revalidate',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            collection, // 'categorias', 'productos', 'sliders', 'all'
            secret: import.meta.env.VITE_CACHE_INVALIDATION_SECRET,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        toast.success(`✅ Caché de ${collection} invalidado correctamente`);
      } else {
        toast.error(`❌ Error: ${data.error || 'No autorizado'}`);
      }
    } catch (error) {
      toast.error(`❌ Error de conexión`);
    }
  };

  return (
    <button
      onClick={invalidateCache}
      className=' w-[20%] md:w-[20%] bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-400 transition-colors cursor-pointer'
    >
      {label}
    </button>
  );
}
