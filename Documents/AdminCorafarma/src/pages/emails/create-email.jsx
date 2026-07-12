"use client"

import { useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore"
import { toast } from "sonner"
import { db } from "../../firebase/firebase-server"
import uploadImageToCloudinary from "../../utils/uploadImages"
import ProductSelectorEmails from "../../components/ProductSelectorEmails"
import PreviewProductGrid from "../../components/PreviewProductsEmail"
import PromotionEmailPreview from "../../components/PromotionEmailPreview"
import AnnouncementEmailPreview from "../../components/AnnouncementEmailPreview"

const TEMPLATE_OPTIONS = [
    { id: "classic", name: "Clásico", description: "Limpio y corporativo", color: "#0f766e" },
    { id: "promotion", name: "Promoción", description: "Pensado para ofertas", color: "#dc2626" },
    { id: "announcement", name: "Novedad", description: "Ideal para lanzamientos", color: "#2563eb" }
]

const DEFAULT_DESIGN = {
    template: "classic",
    heading: "",
    preheader: "",
    heroImage: "",
    heroImageAlt: "",
    accentColor: "#0f766e",
    products: []
}

function getDesign(data) {
    return { ...DEFAULT_DESIGN, ...(data.design || {}), heroImage: data.heroImage || data.design?.heroImage || "" }
}

export default function CreateEmail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const isEditing = Boolean(id)
    const [title, setTitle] = useState("")
    const [subject, setSubject] = useState("")
    const [content, setContent] = useState("")
    const [buttonText, setButtonText] = useState("")
    const [buttonUrl, setButtonUrl] = useState("")
    const [design, setDesign] = useState(DEFAULT_DESIGN)
    const [loading, setLoading] = useState(false)
    const [loadingEmail, setLoadingEmail] = useState(false)
    const [uploadingImage, setUploadingImage] = useState(false)
    const [productosSeleccionadosInfo, setProductosSeleccionadosInfo] = useState([])

    const selectedTemplate = useMemo(
        () => TEMPLATE_OPTIONS.find((template) => template.id === design.template) || TEMPLATE_OPTIONS[0],
        [design.template]
    )

    useEffect(() => {
        if (!isEditing) return
        async function loadEmail() {
            try {
                setLoadingEmail(true)
                const emailSnap = await getDoc(doc(db, "emails", id))
                if (!emailSnap.exists()) {
                    toast.error("Correo no encontrado")
                    navigate("/admin/emails")
                    return
                }
                const data = emailSnap.data()
                setTitle(data.title || "")
                setSubject(data.subject || "")
                setContent(data.content || "")
                setButtonText(data.buttonText || "")
                setButtonUrl(data.buttonUrl || "")
                setDesign(getDesign(data))
            } catch (error) {
                console.error(error)
                toast.error("Error cargando correo")
            } finally {
                setLoadingEmail(false)
            }
        }
        loadEmail()
    }, [id, isEditing, navigate])

    function updateDesign(field, value) {
        setDesign((current) => ({ ...current, [field]: value }))
    }

    function selectTemplate(template) {
        setDesign((current) => ({ ...current, template: template.id, accentColor: template.color }))
    }

    async function handleImageUpload(event) {
        const file = event.target.files?.[0]
        if (!file) return
        if (!file.type.startsWith("image/")) return toast.error("Selecciona un archivo de imagen válido")
        if (file.size > 5 * 1024 * 1024) return toast.error("La imagen no puede superar 5 MB")
        try {
            setUploadingImage(true)
            const { url } = await uploadImageToCloudinary(file, "email")
            updateDesign("heroImage", url)
            toast.success("Imagen cargada")
        } catch (error) {
            console.error(error)
            toast.error("No fue posible cargar la imagen")
        } finally {
            setUploadingImage(false)
            event.target.value = ""
        }
    }

    async function handleSubmit(event) {
        event.preventDefault()
        if (!title.trim()) return toast.error("Título interno requerido")
        if (!subject.trim()) return toast.error("Asunto requerido")
        if (!content.trim()) return toast.error("Contenido requerido")
        try {
            setLoading(true)
            const emailData = {
                title: title.trim(),
                subject: subject.trim(),
                content: content.trim(),
                buttonText: buttonText.trim(),
                buttonUrl: buttonUrl.trim(),
                // Campos nuevos, opcionales y compatibles con las plantillas anteriores.
                design: { ...design, heading: design.heading.trim(), preheader: design.preheader.trim(), heroImageAlt: design.heroImageAlt.trim() },
                heroImage: design.heroImage.trim()
            }
            if (isEditing) {
                await updateDoc(doc(db, "emails", id), { ...emailData, updatedAt: serverTimestamp() })
                toast.success("Correo actualizado")
                navigate("/admin/emails")
                return
            }
            await addDoc(collection(db, "emails"), { ...emailData, status: "draft", createdAt: serverTimestamp() })
            toast.success("Correo creado")
            navigate("/admin/emails")
        } catch (error) {
            console.error(error)
            toast.error("Error guardando correo")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 text-slate-900 dark:bg-gray-900 dark:text-white sm:p-6">
            <form onSubmit={handleSubmit} className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
                <section className="rounded-2xl bg-white p-5 shadow-sm dark:bg-gray-800 sm:p-7">
                    <div className="mb-7">
                        <p className="text-sm font-semibold uppercase tracking-wider text-teal-600">Editor de campaña</p>
                        <h1 className="mt-1 text-3xl font-bold">{isEditing ? "Editar correo" : "Crear correo"}</h1>
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">Combina una plantilla, imagen y llamada a la acción sin perder la estructura actual de tus correos.</p>
                    </div>
                    {loadingEmail && <p className="mb-4 text-sm">Cargando correo…</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <label className="sm:col-span-2">Título interno<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ej.: Oferta clientes julio" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                        <label className="sm:col-span-2">Asunto<input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="El asunto que verá el destinatario" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                    </div>

                    <fieldset className="mt-7"><legend className="font-semibold">Estilo de la plantilla</legend><div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {TEMPLATE_OPTIONS.map((template) => <button key={template.id} type="button" onClick={() => selectTemplate(template)} className={`rounded-xl border-2 p-3 text-left transition ${design.template === template.id ? "border-teal-600 bg-teal-50" : "border-slate-200 hover:border-slate-400"}`}><span className="mb-3 block h-2 rounded-full" style={{ backgroundColor: template.color }} /><strong className="block">{template.name}</strong><span className="text-xs text-slate-500">{template.description}</span></button>)}
                    </div></fieldset>
                    {(design.template === "promotion" || design.template === "announcement") && (
                        <fieldset className="mt-7">
                            <legend className="font-semibold">Productos destacados</legend>
                            <p className="mt-1 text-xs text-slate-500">
                                Selecciona los productos que quieres mostrar en este correo.
                            </p>
                            <ProductSelectorEmails
                                selectedIds={design.products || []}
                                onChange={(ids) => updateDesign("products", ids)}
                                onSelectedProductsChange={setProductosSeleccionadosInfo}

                            />
                        </fieldset>
                    )}

                    <div className="mt-7 grid gap-4 sm:grid-cols-2">
                        <label>Encabezado del correo<input value={design.heading} onChange={(e) => updateDesign("heading", e.target.value)} placeholder="Una frase que capte atención" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                        <label>Texto de vista previa<input value={design.preheader} onChange={(e) => updateDesign("preheader", e.target.value)} placeholder="Aparece junto al asunto" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                        <label>Color principal<input type="color" value={design.accentColor} onChange={(e) => updateDesign("accentColor", e.target.value)} className="mt-1.5 block h-12 w-full cursor-pointer rounded-lg border border-slate-300 p-1" /></label>
                        <label>Imagen principal<input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} className="mt-1.5 block w-full text-sm" /><span className="mt-1 block text-xs text-slate-500">JPG, PNG o WebP · máximo 5 MB {uploadingImage && "· Cargando…"}</span></label>
                        <label className="sm:col-span-2">URL de imagen (opcional)<input type="url" value={design.heroImage} onChange={(e) => updateDesign("heroImage", e.target.value)} placeholder="https://…" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                        <label className="sm:col-span-2">Descripción de la imagen<input value={design.heroImageAlt} onChange={(e) => updateDesign("heroImageAlt", e.target.value)} placeholder="Ej.: Productos destacados Corafarma" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label>
                    </div>

                    <div className="mt-7 grid gap-4"><label className="font-semibold">Mensaje<textarea required rows={8} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Escribe el mensaje de tu campaña…" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 font-normal text-slate-900" /></label><div className="grid gap-4 sm:grid-cols-2"><label>Texto del botón<input value={buttonText} onChange={(e) => setButtonText(e.target.value)} placeholder="Ver productos" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label><label>Enlace del botón<input type="url" value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} placeholder="https://…" className="mt-1.5 w-full rounded-lg border border-slate-300 p-3 text-slate-900" /></label></div></div>
                    <div className="mt-7 flex flex-wrap gap-3"><button type="submit" disabled={loading || loadingEmail || uploadingImage} className="rounded-lg bg-teal-700 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">{loading ? "Guardando…" : isEditing ? "Guardar cambios" : "Guardar correo"}</button><button type="button" onClick={() => navigate("/admin/emails")} className="rounded-lg border border-slate-300 px-5 py-3 font-semibold">Cancelar</button></div>
                </section>

                <aside className="xl:sticky xl:top-5 xl:h-fit">
                    {design.template === "promotion" ? (
                        <PromotionEmailPreview
                            design={design}
                            content={content}
                            buttonText={buttonText}
                            productos={productosSeleccionadosInfo}
                            mostrarDescuento={true}
                        />
                    ) : design.template === "announcement" ? (
                        <AnnouncementEmailPreview
                            design={design}
                            content={content}
                            buttonText={buttonText}
                            productos={productosSeleccionadosInfo}
                        />
                    ) : (
                        // tu preview genérico actual (classic / announcement)
                        <div className="overflow-hidden rounded-2xl bg-slate-200 p-3 shadow-sm dark:bg-gray-700">
                            <div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <span>Vista previa</span><span>{selectedTemplate.name}</span>
                            </div>
                            <div className="overflow-hidden rounded-lg bg-white text-slate-800 shadow">
                                <div className="px-6 py-4 text-xs text-slate-500 bg-gray-400">{design.preheader || "Texto de vista previa de tu correo"}</div>
                                <div className="mb-5 bg-red-600 w-full rounded text-white font-bold text-center p-3">CORAFARMA</div>
                                {design.heroImage && <img src={design.heroImage} alt={design.heroImageAlt || "Imagen de campaña"} className="h-44 w-full object-cover" />}
                                <div className="p-7 bg-gray-200">
                                    {design.heading &&
                                        <h2 className="mb-4 text-2xl font-bold leading-tight">{design.heading}</h2>}
                                    <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">{content || "Aquí aparecerá el mensaje de tu campaña."}</p>
                                    <PreviewProductGrid
                                        productos={productosSeleccionadosInfo}
                                        accentColor={design.accentColor}
                                        mostrarDescuento={design.template === "promotion"}
                                    />
                                    {buttonText &&
                                        <div className="mt-6">
                                            <span className="inline-block rounded-md px-5 py-3 text-sm font-bold text-white" style={{ backgroundColor: design.accentColor }}>{buttonText}</span>
                                        </div>}
                                    <div className="bg-red-600 w-full ">
                                        <p className="mt-8 border-t pt-4 text-center text-xs text-slate-200">Corafarma</p>
                                        <p className="text-xs text-center text-gray-400">Cuidando a los que más quieres</p>
                                        <div className="flex flex-row text-white text-sm gap-2 justify-center">
                                            <p>WhatsApp</p>
                                            <p>Instagram</p>
                                            <p>Facebook</p>

                                        </div>
                                        <p className="text-sm text-white">© 2026 CORAFARMA. Todos los derechos reservados</p>
                                        <div className="flex flex-row text-white text-sm gap-2 justify-center p-2">
                                            <a href="/">Política de privacidad | Términos y condiciones</a>

                                        </div>
                                    </div>
                                </div></div></div>)}
                </aside>
            </form>
        </div>
    )
}
