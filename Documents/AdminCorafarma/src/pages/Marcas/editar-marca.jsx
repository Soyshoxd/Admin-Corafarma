import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase-server';
import { toast } from 'sonner';
import uploadImageToCloudinary from '../../utils/uploadImages';

const EditarMarca = () => {
    const { id: rawId } = useParams();
    const id = decodeURIComponent(rawId); // 👈 convierte "%20" y "%26" de nuevo a espacios y &
    const [nombre, setNombre] = useState('');
    const [icono, setIcono] = useState(null);
    const [preview, setPreview] = useState(null);
    const [mostrarEnSlider, setMostrarEnSlider] = useState(false)
    const [imagenPublicId, setImagenPublicId] = useState(null);
    const navigate = useNavigate();


    useEffect(() => {
        const obtenerMarcas = async () => {
            const docRef = doc(db, 'marcas', id);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                const data = docSnap.data();
                setNombre(data.nombre || '');
                setPreview(data.icono?.url || null);
                setImagenPublicId(data.icono?.publicId || null);
                setMostrarEnSlider(data.mostrarEnSlider || false);

            }
        };

        obtenerMarcas();
    }, [id]);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setIcono(file);
        setPreview(URL.createObjectURL(file));
    };
    const actualizarMarca = async (e) => {
        e.preventDefault();
        try {
            let imgData = {
                url: preview,
                publicId: imagenPublicId
            };

            // 🔥 Si el usuario subió una nueva imagen
            if (icono instanceof File) {

                // 1️⃣ subir nueva imagen
                const nuevaImagen = await uploadImageToCloudinary(icono, "logo");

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

            const marcaData = {
                nombre,
                mostrarEnSlider: mostrarEnSlider || false,
                icono: imgData,
            };

            const ref = doc(db, 'marcas', id);
            await updateDoc(ref, marcaData);
            toast.success('✅ Marca actualizada');
            navigate('/admin/marcas');
        } catch (error) {
            console.error("Error actualizando marca:", error);
            toast.error('❌ Error al actualizar la marca');
        }
    };

    return (
        <div className="h-dvh flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white ">
            <h1 className="text-2xl font-bold mb-4">Editar marca</h1>

            <form onSubmit={actualizarMarca} className="flex flex-col gap-5 w-[95%] md:w-[80%] bg-white dark:bg-gray-700  rounded-md justify-center p-5 text-black dark:text-white">
                <h1 className=' font-bold'>Nombre de la marca:</h1>
                <input
                    type="text"
                    placeholder="Nombre de la marca"
                    className="p-2 text-black bg-gray-200"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                />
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
                <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">¿Mostrar en slider?</label>
                    <button
                        type="button"
                        onClick={() => setMostrarEnSlider(!mostrarEnSlider)}
                        className={`max-w-11 md:w-18 h-5 flex items-center rounded-full ${mostrarEnSlider ? 'bg-green-500' : 'bg-gray-400'}`}
                    >
                        <div className={`h-4 w-4 bg-white rounded-full transition ${mostrarEnSlider ? 'translate-x-5' : 'translate-x-1'}`} />
                    </button>
                </div>
                <button type="submit" className="cursor-pointer bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
                    Actualizar Marca
                </button>
            </form>
        </div>
    );
};

export default EditarMarca;
