import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../../firebase/firebase-server';
import { toast } from 'sonner';
import uploadImageToCloudinary from '../../utils/uploadImages';
import InputMoneda from '../../components/input-moneda';
import CategoriasMultiSelect from '../../components/CategoriasMultiSelect';

const EditarProducto = () => {
  const { id } = useParams();
  const [nombre, setNombre] = useState('')
  const [precio, setPrecio] = useState('')
  const [biografia, setBiografia] = useState('')
  const [descripcioncorta, setDescripcionCorta] = useState('')
  const [mostrarEnSlider, setMostrarEnSlider] = useState(false)
  const [marcas, setMarcas] = useState([])
  const [marcaSeleccionada, setMarcaSeleccionada] = useState('')
  const [descuento, setDescuento] = useState(0)
  // 📌 Categorías (MULTI)
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState({
    categoriaIds: [],
    subcategoriaIds: []
  })

  const [categoriasDisponibles, setCategoriasDisponibles] = useState([])

  // 📌 Imagen
  const [img, setImg] = useState(null)
  const [preview, setPreview] = useState(null)

  // 📌 Opciones personalizables
  const [opciones, setOpciones] = useState([])
  const [nuevaOpcion, setNuevaOpcion] = useState({ nombre: '', valores: [''] })
  const [mostrarFormOpcion, setMostrarFormOpcion] = useState(false)
  const [opcionEditando, setOpcionEditando] = useState(null);
  const [imagenPublicId, setImagenPublicId] = useState(null)
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMarcas = async () => {
      const marcasRef = collection(db, 'marcas')
      const snapshot = await getDocs(marcasRef)

      setMarcas(
        snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
      )
    }

    fetchMarcas()
  }, [])

  const marcaObj = marcas.find(m => m.id === marcaSeleccionada)

  useEffect(() => {
    const cargarCategorias = async () => {
      const snapshot = await getDocs(collection(db, 'categorias'));
      const categorias = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCategoriasDisponibles(categorias);
    };

    const obtenerProducto = async () => {
      const docRef = doc(db, 'productos', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setNombre(data.nombre || '');
        setDescripcionCorta(data.descripcioncorta || '');
        setMarcaSeleccionada(data.marcaId || '');
        setDescuento(data.descuento || 0);
        setBiografia(data.biografia || '');
        setCategoriaSeleccionada({
          categoriaIds: data.categoriaIds || [],
          subcategoriaIds: data.subcategoriaIds || []
        });
        ;
        setPrecio(data.precio || '');
        setOpciones(data.opciones || []);
        setMostrarEnSlider(data.mostrarEnSlider || false);
        setPreview(data.imagen?.url || null);
        setImagenPublicId(data.imagen?.publicId || null);
      }
    };

    cargarCategorias();
    obtenerProducto();
  }, [id]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImg(file);
    setPreview(URL.createObjectURL(file));
  };
  const generarSlug = (text) => text.toLowerCase().replace(/\s+/g, '-');

  const actualizarProducto = async (e) => {
    e.preventDefault();

    try {

      let imgData = {
        url: preview,
        publicId: imagenPublicId
      };

      // 🔥 Si sube nueva imagen
      if (img instanceof File) {

        // subir nueva
        const nuevaImagen = await uploadImageToCloudinary(img, "productos");

        imgData = nuevaImagen;

        // borrar imagen vieja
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

      const slug = generarSlug(nombre);

      const productoData = {
        nombre,
        descripcioncorta,
        biografia,
        categoriaIds: categoriaSeleccionada.categoriaIds,
        subcategoriaIds: categoriaSeleccionada.subcategoriaIds,
        marcaId: marcaObj?.id || '',
        marcaNombre: marcaObj?.nombre || '',
        precio,
        descuento,
        imagen: imgData,
        opciones,
        mostrarEnSlider,
        slug,
      };

      const ref = doc(db, 'productos', id);
      await updateDoc(ref, productoData);

      toast.success('✅ Producto actualizado');
      navigate('/admin/productos');

    } catch (error) {
      console.error(error);
      toast.error('❌ Error al actualizar el producto');
    }
  };

  // ---------- Opciones personalizadas ----------
  const guardarOpcion = () => {
    if (!nuevaOpcion.nombre.trim() || nuevaOpcion.valores.some(v => !v.trim())) {
      toast.error("❌ Completa todos los campos de la opción");
      return;
    }

    const nueva = {
      id: crypto.randomUUID(),
      ...nuevaOpcion,
    };
    setOpciones(prev => [...prev, nueva]);
    setNuevaOpcion({ nombre: '', valores: [''] });
    setMostrarFormOpcion(false);
  };

  const eliminarOpcion = (id) => {
    setOpciones(prev => prev.filter(op => op.id !== id));
  };

  const actualizarNombreOpcion = (opId, nuevoNombre) => {
    setOpciones(prev =>
      prev.map(op =>
        op.id === opId ? { ...op, nombre: nuevoNombre } : op
      )
    );
  };
  const actualizarValorExistente = (opId, index, nuevoValor) => {
    setOpciones(prev =>
      prev.map(op => {
        if (op.id !== opId) return op;

        const nuevosValores = [...op.valores];
        nuevosValores[index] = nuevoValor;

        return { ...op, valores: nuevosValores };
      })
    );
  };
  const agregarValorExistente = (opId) => {
    setOpciones(prev =>
      prev.map(op =>
        op.id === opId
          ? { ...op, valores: [...op.valores, ''] }
          : op
      )
    );
  };
  const eliminarValorExistente = (opId, index) => {
    setOpciones(prev =>
      prev.map(op => {
        if (op.id !== opId) return op;

        const nuevosValores = op.valores.filter((_, i) => i !== index);

        return { ...op, valores: nuevosValores };
      })
    );
  };
  const guardarCambiosOpcion = (opId) => {
    const opcion = opciones.find(op => op.id === opId);

    if (!opcion.nombre.trim()) {
      toast.error("❌ El nombre no puede estar vacío");
      return;
    }

    if (opcion.valores.some(v => !v.trim())) {
      toast.error("❌ No puede haber valores vacíos");
      return;
    }

    const valoresUnicos = new Set(opcion.valores);
    if (valoresUnicos.size !== opcion.valores.length) {
      toast.error("❌ No puede haber valores duplicados");
      return;
    }

    setOpcionEditando(null);
    toast.success("✅ Opción actualizada");
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-gray-200 dark:bg-gray-900 text-black dark:text-white min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Editar producto</h1>

      <form onSubmit={actualizarProducto} className="flex flex-col gap-5 w-full md:w-[70%] bg-white dark:bg-gray-700  rounded-md justify-center p-5 text-black dark:text-white">
        <h1 className=' font-bold'>Nombre del producto:</h1>
        <input
          type="text"
          placeholder="Nombre del producto"
          className="p-2 text-black bg-gray-200"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <h1 className=' font-bold'>Descripcion corta del producto:</h1>
        <input
          type="text"
          placeholder="Descripción corta"
          className="p-2 text-black bg-gray-200"
          value={descripcioncorta}
          onChange={(e) => setDescripcionCorta(e.target.value)}
        />
        <h1 className='font-bold'>Descripcion del producto:</h1>
        <textarea
          placeholder="Descripción"
          className="p-2 text-black bg-gray-200"
          value={biografia}
          onChange={(e) => setBiografia(e.target.value)}
          required
        />
        <CategoriasMultiSelect
          categorias={categoriasDisponibles}
          value={categoriaSeleccionada}
          onChange={setCategoriaSeleccionada}
        />
        <h1>Marca:</h1>
        <select
          value={marcaSeleccionada}
          onChange={(e) => setMarcaSeleccionada(e.target.value)}
          className="p-2 text-black bg-gray-200"
        >
          <option value="">{marcaSeleccionada}</option>
          {marcas.map(marca => (
            <option key={marca.id} value={marca.id}>{marca.nombre}</option>
          ))}
        </select>
        <h1 className='font-bold'>Precio: </h1>
        <InputMoneda
          value={precio}
          onChange={setPrecio}
        />
        <h1 className=' font-bold'>Descuento %:</h1>
        <input
          type="number"
          placeholder="Descuento"
          className="p-2 text-black bg-gray-200"
          value={descuento}
          onChange={(e) => setDescuento(e.target.value)}
        />
        <h1 className=' font-bold'>Imagen del producto:</h1>
        <label className="flex flex-col items-center border-2 border-dashed p-5 rounded-lg cursor-pointer">
          <p className="text-sm text-gray-600 dark:text-gray-300">Haz clic para subir imagen</p>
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

        {/* 🔧 Opciones personalizadas */}
        <div className="border border-gray-300 p-4 rounded-lg bg-gray-100 dark:bg-gray-800">
          <div className="flex justify-between mb-2">
            <h3 className="font-semibold">Opciones del producto</h3>
            <button
              type="button"
              onClick={() => setMostrarFormOpcion(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition max-w-[140px]"
            >
              + Nueva opción
            </button>
          </div>

          {opciones.map(op => (
            <div key={op.id} className="mb-3 bg-gray-300 dark:bg-gray-600 p-3 rounded border">

              {opcionEditando === op.id ? (
                <>
                  {/* EDIT MODE */}

                  <input
                    type="text"
                    value={op.nombre}
                    onChange={(e) => actualizarNombreOpcion(op.id, e.target.value)}
                    placeholder="Nombre de la opción"
                    className="w-full p-2 mb-3 border rounded text-black dark:text-white"
                  />

                  {op.valores.map((valor, i) => (
                    <div key={i} className="flex gap-2 mb-2 text-black dark:text-white">
                      <input
                        type="text"
                        value={valor}
                        onChange={(e) =>
                          actualizarValorExistente(op.id, i, e.target.value)
                        }
                        className="flex-1 p-2 border rounded "
                        placeholder={`Valor ${i + 1}`}
                      />

                      {op.valores.length > 1 && (
                        <button
                          type="button"
                          onClick={() => eliminarValorExistente(op.id, i)}
                          className="text-red-600 px-2"
                        >
                          ✖
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() => agregarValorExistente(op.id)}
                    className="text-blue-500 text-sm mb-3 font-bold"
                  >
                    + Agregar valor
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => guardarCambiosOpcion(op.id)}
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                    >
                      Guardar
                    </button>

                    <button
                      type="button"
                      onClick={() => setOpcionEditando(null)}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded"
                    >
                      Cancelar
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* NORMAL VIEW */}

                  <div className="flex justify-between items-center">
                    <strong>{op.nombre}</strong>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setOpcionEditando(op.id)}
                        className="text-yellow-500 hover:text-yellow-600 font-bold"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => eliminarOpcion(op.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        ✖
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {op.valores.map((v, i) => (
                      <span
                        key={i}
                        className="bg-blue-100 dark:bg-gray-400 px-2 py-1 text-xs rounded"
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
          {mostrarFormOpcion && (
            <div className="bg-white dark:bg-gray-700 p-4 rounded border border-gray-300">
              <h4 className="font-medium text-gray-700 dark:text-white mb-3">Nueva Opción</h4>

              <input
                type="text"
                placeholder="Nombre de la opción (ej: Sabor, Tamaño, Color)"
                className="w-full p-2 border border-gray-300 rounded mb-3 text-black dark:text-white"
                value={nuevaOpcion.nombre}
                onChange={(e) => setNuevaOpcion(prev => ({ ...prev, nombre: e.target.value }))}
              />

              <div className="space-y-2 mb-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-white">Valores disponibles:</label>
                {nuevaOpcion.valores.map((valor, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      placeholder={`Valor ${index + 1} (ej: Fresa, Grande, Rojo)`}
                      className="flex-1 p-2 border border-gray-300 rounded text-black dark:text-white"
                      value={valor}
                      onChange={(e) => actualizarValorOpcion(index, e.target.value)}
                    />
                    {nuevaOpcion.valores.length > 1 && (
                      <button
                        type="button"
                        onClick={() => eliminarValorOpcion(index)}
                        className="text-red-600 hover:text-red-800 px-2"
                      >
                        ✖
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={agregarValorOpcion}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  + Agregar otro valor
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={guardarOpcion}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                >
                  Guardar Opción
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarFormOpcion(false);
                    setNuevaOpcion({ nombre: '', valores: [''] });
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Toggle slider */}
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

        <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
          Guardar producto
        </button>
      </form>
    </div>
  );
};

export default EditarProducto;
