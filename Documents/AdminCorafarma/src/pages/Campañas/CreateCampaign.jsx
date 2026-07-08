"use client"

import { useEffect, useState } from "react"
import { db } from "../../firebase/firebase-server"

import uploadImageToCloudinary from "../../utils/uploadImages"
import ProductSelector from "../../components/product-selector"
import { InvalidateCacheButton } from "../../components/Invalidate-Cache"
import { toast } from "sonner"
import { useNavigate, useParams } from "react-router-dom";

import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    serverTimestamp,
    updateDoc
} from "firebase/firestore";


export default function CreateCampaign() {

    const [name, setName] = useState("")
    const [discount, setDiscount] = useState("")
    const [type, setType] = useState("category")
    const [categoryId, setCategoryId] = useState("")
    const [selectedProducts, setSelectedProducts] = useState([])
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [priority, setPriority] = useState(1)
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [categories, setCategories] = useState([])

    const { id } = useParams();
    const navigate = useNavigate();

    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [loadingCampaign, setLoadingCampaign] = useState(false);


    useEffect(() => {
        async function fetchCategories() {
            try {
                const snapshot = await getDocs(collection(db, "categorias"))
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }))
                setCategories(data)
            } catch (error) {
                console.error("Error cargando categorías", error)
            }
        }

        fetchCategories()
    }, [])
    useEffect(() => {

        if (!isEditing) return;

        async function loadCampaign() {

            try {

                setLoadingCampaign(true);

                const campaignRef = doc(db, "campaigns", id);
                const campaignSnap = await getDoc(campaignRef);

                if (!campaignSnap.exists()) {
                    toast.error("Campaña no encontrada");
                    navigate("/admin/campanas");
                    return;
                }

                const data = campaignSnap.data();

                setName(data.name || "");
                setDiscount(data.discount || "");
                setType(data.type || "category");

                setCategoryId(data.categoryId || "");

                setSelectedProducts(data.productIds || []);

                setPriority(data.priority || 1);

                setStartDate(
                    data.startDate?.toDate().toISOString().slice(0, 16) || ""
                );

                setEndDate(
                    data.endDate?.toDate().toISOString().slice(0, 16) || ""
                );

                setPreview(data.bannerImage || null);

            } catch (error) {

                console.error(error);
                toast.error("Error cargando campaña");

            } finally {

                setLoadingCampaign(false);

            }
        }

        loadCampaign();

    }, [id, isEditing, navigate]);


    const handleFileChange = (e) => {
        const archivo = e.target.files[0]
        setFile(archivo)
        setPreview(archivo ? URL.createObjectURL(archivo) : null)
    }
    async function handleSubmit(e) {
        e.preventDefault()

        let bannerImage = preview;
        let imagenPublicId = null;

        if (file) {

            const banner = await uploadImageToCloudinary(file, "campaigns");

            bannerImage = banner.url;
            imagenPublicId = banner.publicId;

        }
        const campaignData = {

            name: name.trim(),

            discount: Number(discount),

            type,

            categoryId:
                type === "category"
                    ? categoryId
                    : null,

            productIds:
                type === "manual"
                    ? selectedProducts
                    : null,

            active: true,

            startDate: new Date(startDate),

            endDate: new Date(endDate),

            priority: Number(priority),

            bannerImage,

        };

        if (isEditing) {

            await updateDoc(
                doc(db, "campaigns", id),
                {
                    ...campaignData,

                    ...(imagenPublicId && {
                        imagenPublicId
                    }),

                    updatedAt: serverTimestamp()
                }
            );

            toast.success("Campaña actualizada");

            navigate("/admin/campanas");

            return;
        }

        if (!name.trim()) return alert("Nombre requerido")
        if (!isEditing && !file) {

            toast.error("Selecciona un banner");

            return;

        }
        if (!discount || discount <= 0) return toast.error("Descuento inválido")
        if (!startDate || !endDate) return toast.error("Fechas requeridas")

        if (type === "category" && !categoryId)
            return toast.error("Selecciona categoría")

        if (type === "manual" && selectedProducts.length === 0)
            return toast.error("Selecciona productos")
        try {
            const banner = await uploadImageToCloudinary(file, "campaigns")

            await addDoc(
                collection(db, "campaigns"),
                {

                    ...campaignData,

                    imagenPublicId,

                    createdAt: serverTimestamp()

                }
            );

            toast.success("Campaña creada");

            // 🔥 Reset limpio
            setName("")
            setDiscount("")
            setCategoryId("")
            setSelectedProducts([])
            setStartDate("")
            setEndDate("")
            setPriority(1)

        } catch (error) {
            console.error(error)
            alert("Error creando campaña")
        }
    }

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white min-h-screen">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full md:w-[70%] bg-white dark:bg-gray-700 rounded-md justify-center p-5 text-black dark:text-white">
                <h1 className="text-3xl font-bold text-center">
                    {isEditing ? "Editar campaña" : "Crear campaña"}
                </h1>
                <h1 className="font-bold">Nombre:</h1>
                <input
                    placeholder="Nombre campaña"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="border p-2 w-full"
                />
                <h1 className="font-bold">Banner</h1>
                <label className="border-2 border-dashed p-4 text-center cursor-pointer">
                    <input type="file" hidden accept="image/*" onChange={handleFileChange} />
                    Subir imagen (600 x 900px)
                    {preview && <img src={preview} className="w-80 h-40 mt-2 mx-auto" />}
                </label>
                <h1 className="font-bold">Descuento:</h1>
                <input
                    type="number"
                    placeholder="Descuento %"
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                    className="border p-2 w-full"
                />
                <h1 className="font-bold">Modo de campaña:</h1>
                <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                    className="border p-2 w-full"
                >
                    <option value="category">Por categoría</option>
                    <option value="manual">Por productos específicos</option>
                </select>

                {type === "category" && (
                    <select
                        value={categoryId}
                        onChange={e => setCategoryId(e.target.value)}
                        className="border p-2 w-full text-black dark:text-white"
                    >
                        <option value="">Selecciona una categoría</option>
                        {categories.map(cat => (
                            <option className="text-black dark:text-white" key={cat.id} value={cat.id}>
                                {cat.nombre}
                            </option>
                        ))}
                    </select>
                )}

                {type === "manual" && (
                    <ProductSelector
                        selectedProducts={selectedProducts}
                        setSelectedProducts={setSelectedProducts}
                    />
                )}
                <h1 className="font-bold">Tiempo de inicio:</h1>
                <input
                    type="datetime-local"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="border p-2 w-full"
                />
                <h1 className="font-bold">Tiempo de inicio:</h1>
                <input
                    type="datetime-local"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="border p-2 w-full"
                />
                <h1 className="font-bold">Prioridad:</h1>
                <input
                    type="number"
                    placeholder="Prioridad (1 = baja)"
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    className="border p-2 w-full"
                />

                <button
                    type="submit"
                    disabled={loading || loadingCampaign}
                    className="bg-blue-600 text-white p-2 rounded-lg"
                >
                    {
                        loading
                            ? "Guardando..."
                            : isEditing
                                ? "Actualizar campaña"
                                : "Crear campaña"
                    }
                </button>
            </form>
        </div>
    )
}