"use client"

import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { db } from "../../firebase/firebase-server"

import {
    addDoc,
    collection,
    doc,
    getDoc,
    updateDoc,
    serverTimestamp
} from "firebase/firestore"

import { toast } from "sonner"

export default function CreateEmail() {

    const { id } = useParams()
    const navigate = useNavigate()
    const isEditing = Boolean(id)

    const [title, setTitle] = useState("")
    const [subject, setSubject] = useState("")
    const [content, setContent] = useState("")
    const [buttonText, setButtonText] = useState("")
    const [buttonUrl, setButtonUrl] = useState("")

    const [loading, setLoading] =
        useState(false)

    const [loadingEmail, setLoadingEmail] =
        useState(false)

    useEffect(() => {

        if (!isEditing) return

        async function loadEmail() {

            try {

                setLoadingEmail(true)

                const emailRef =
                    doc(db, "emails", id)

                const emailSnap =
                    await getDoc(emailRef)

                if (!emailSnap.exists()) {

                    toast.error(
                        "Correo no encontrado"
                    )

                    navigate("/admin/emails")
                    return
                }

                const data =
                    emailSnap.data()

                setTitle(data.title || "")
                setSubject(data.subject || "")
                setContent(data.content || "")
                setButtonText(data.buttonText || "")
                setButtonUrl(data.buttonUrl || "")

            } catch (error) {

                console.error(error)

                toast.error(
                    "Error cargando correo"
                )
            }

            finally {

                setLoadingEmail(false)
            }
        }

        loadEmail()

    }, [id, isEditing, navigate])

    async function handleSubmit(e) {

        e.preventDefault()

        if (!title.trim())
            return toast.error(
                "Título requerido"
            )

        if (!subject.trim())
            return toast.error(
                "Asunto requerido"
            )

        if (!content.trim())
            return toast.error(
                "Contenido requerido"
            )

        try {

            setLoading(true)

            const emailData = {
                title:
                    title.trim(),

                subject:
                    subject.trim(),

                content:
                    content.trim(),

                buttonText:
                    buttonText.trim(),

                buttonUrl:
                    buttonUrl.trim()
            }

            if (isEditing) {

                await updateDoc(
                    doc(db, "emails", id),
                    {
                        ...emailData,

                        updatedAt:
                            serverTimestamp()
                    }
                )

                toast.success(
                    "Correo actualizado"
                )

                navigate("/admin/emails")
                return
            }

            await addDoc(
                collection(db, "emails"),
                {
                    ...emailData,

                    status:
                        "draft",

                    createdAt:
                        serverTimestamp()
                }
            )

            toast.success(
                "Correo creado"
            )

            setTitle("")
            setSubject("")
            setContent("")
            setButtonText("")
            setButtonUrl("")

        } catch (error) {

            console.error(error)

            toast.error(
                "Error guardando correo"
            )
        }

        finally {

            setLoading(false)
        }
    }

    return (

        <div className="flex justify-center p-5 bg-gray-200 dark:bg-gray-900 min-h-screen">

            <form
                onSubmit={handleSubmit}
                className="w-full md:w-[70%] bg-white dark:bg-gray-700 rounded-lg p-5 flex flex-col gap-4"
            >

                <h1 className="text-4xl font-bold text-black dark:text-white text-center">
                    {
                        isEditing
                            ? "Editar correo"
                            : "Crear correo"
                    }
                </h1>

                {
                    loadingEmail && (
                        <p>
                            Cargando correo...
                        </p>
                    )
                }
                
                <h1  className="font-bold text-black dark:text-white">Título interno</h1>
                <input
                    placeholder="Título interno"
                    value={title}
                    onChange={(e) =>
                        setTitle(
                            e.target.value
                        )
                    }
                    className="border p-2 text-black dark:text-white"
                />

                <h1  className="font-bold text-black dark:text-white">Asunto</h1>
                <input
                    placeholder="Asunto"
                    value={subject}
                    onChange={(e) =>
                        setSubject(
                            e.target.value
                        )
                    }
                    className="border p-2 text-black dark:text-white"
                />
                
                <h1  className="font-bold text-black dark:text-white">Contenido</h1>
                <textarea
                    rows={10}
                    placeholder="Contenido"
                    value={content}
                    onChange={(e) =>
                        setContent(
                            e.target.value
                        )
                    }
                    className="border p-2 text-black dark:text-white"
                />
                <h1  className="font-bold text-black dark:text-white">Texto del botón</h1>
                <input
                    placeholder="Texto del botón"
                    value={buttonText}
                    onChange={(e) =>
                        setButtonText(
                            e.target.value
                        )
                    }
                    className="border p-2 text-black dark:text-white"
                />

                <h1  className="font-bold text-black dark:text-white">URL del botón</h1>
                <input
                    placeholder="URL del botón"
                    value={buttonUrl}
                    onChange={(e) =>
                        setButtonUrl(
                            e.target.value
                        )
                    }
                    className="border p-2 text-black dark:text-white"
                />

                <button
                    type="submit"
                    disabled={loading || loadingEmail}
                    className="bg-blue-600 text-white p-2 rounded"
                >
                    {
                        loading
                            ? "Guardando..."
                            : isEditing
                                ? "Actualizar correo"
                                : "Crear correo"
                    }
                </button>

            </form>

        </div>
    )
}
