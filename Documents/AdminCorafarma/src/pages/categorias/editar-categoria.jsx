import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase-server';
import { toast } from 'sonner';
import uploadImageToCloudinary from '../../utils/uploadImages';

const EditarCategoria = () => {
  const { id: rawId } = useParams();
  const id = decodeURIComponent(rawId); // 👈 convierte "%20" y "%26" de nuevo a espacios y &
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('')
  const [icono, setIcono] = useState(null);
  const [preview, setPreview] = useState(null);
  const [parentId, setParentId] = useState('')
  const [categoriasPadre, setCategoriasPadre] = useState([])
  const [imagenPublicId, setImagenPublicId] = useState(null);

  const navigate = useNavigate();


  useEffect(() => {
    const obtenerCategoria = async () => {
      const docRef = doc(db, 'categorias', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setNombre(data.nombre || '');
        setDescripcion(data.descripcion || '');
        setPreview(data.icono.url || data.icono || null);
        setParentId(data.parentId || '');
        setImagenPublicId(data.icono.publicId || null);
      }
    };

    obtenerCategoria();
  }, [id]);


  useEffect(() => {
    const fetchCategorias = async () => {
      const snapshot = await getDocs(collection(db, 'categorias'))
      const padres = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(cat => cat.nivel === 0)

      setCategoriasPadre(padres)
    }

    fetchCategorias()
  }, [])


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setIcono(file);
    setPreview(URL.createObjectURL(file));
  };
  
  const actualizarCategoria = async (e) => {
    e.preventDefault();

    try {

      let imgData = {
        url: preview,
        publicId: imagenPublicId
      };

      // 🔥 Si el usuario subió una nueva imagen
      if (icono instanceof File) {

        // 1️⃣ subir nueva imagen
        const nuevaImagen = await uploadImageToCloudinary(icono, "category");

        imgData = nuevaImagen;

        // 2️⃣ borrar imagen vieja
        if (imagenPublicId) {
          await fetch("/api/delete-image", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              publicId: imagenPublicId,
            }),
          });
        }
      }

      // 3️⃣ actualizar Firestore
      const categoriaData = {
        nombre,
        descripcion,
        parentId,
        icono: imgData,
      };

      const ref = doc(db, "categorias", id);
      await updateDoc(ref, categoriaData);

      toast.success("✅ Categoría actualizada");
      navigate("/admin/categorias");

    } catch (error) {
      console.error(error);
      toast.error("❌ Error al actualizar la categoría");
    }
  };

  return (
    <div className="h-dvh flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white ">
      <h1 className="text-2xl font-bold mb-4">Editar categoria</h1>

      <form onSubmit={actualizarCategoria} className="flex flex-col gap-5 w-[95%] md:w-[80%] bg-white dark:bg-gray-700  rounded-md justify-center p-5 text-black dark:text-white">
        <h1 className=' font-bold'>Nombre del producto:</h1>
        <input
          type="text"
          placeholder="Nombre de la categoria"
          className="p-2 text-black bg-gray-200"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          className="p-2 bg-gray-300  dark:text-black"
          required
        />
        <select
          value={parentId || ""}
          onChange={(e) => setParentId(e.target.value)}
          className="p-2 bg-gray-300 dark:text-black"
        >
          <option value="">Sin categoría padre</option>

          {categoriasPadre.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
        <h3 className='font-bold'>Subir Icono</h3>
        <label className="flex flex-col items-center border-2 border-dashed p-5 rounded-lg cursor-pointer">
          <p className="text-sm text-gray-600 dark:text-gray-200">Haz clic para subir imagen</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          {preview && (
            <img src={preview} className="mt-2 w-24 h-24 object-contain rounded" />
          )}
        </label>
        <button type="submit" className="cursor-pointer bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Actualizar categoria
        </button>
      </form>
    </div>
  );
};

export default EditarCategoria;
