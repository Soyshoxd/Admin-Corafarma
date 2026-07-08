import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import { toast } from 'sonner';
import { auth, db } from '../firebase/firebase-server';
import { PERMISOS } from '../config/permisos';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const RegisterAdmin = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [rol, setRol] = useState("viewer");
  const [showPassword, setShowPassword] = useState(false);

  const togglePermiso = (permiso) => {
    if (selectedPerms.includes(permiso)) {
      setSelectedPerms(selectedPerms.filter(p => p !== permiso));
    } else {
      setSelectedPerms([...selectedPerms, permiso]);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      // 1. Verificar que no exista un usuario con ese username
      const q = query(collection(db, 'user-admin'), where('username', '==', username));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        toast.error('El nombre de usuario ya está en uso');
        return;
      }

      // 2. Crear el usuario en Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      //permisos
      let permisosFinales = selectedPerms;

      // 🔥 si es admin → no necesita permisos
      if (rol === "admin") {
        permisosFinales = [];
      }

      // 3. Guardar los datos en la colección user-admin
      await addDoc(collection(db, 'user-admin'), {
        uid: user.uid,
        username,
        email,
        rol: 'admin',
        permisos: permisosFinales,
        creado: new Date()
      });
      await fetch("http://localhost:4000/make-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uid: user.uid }),
      });
      toast.success('Administrador creado correctamente');
    } catch (error) {
      console.error(error);
      toast.error('Error al registrar el administrador');
    }
  };

  return (
    <form onSubmit={handleRegister} className="p-8 border rounded w-full max-w-md space-y-4">
      <h2 className="text-xl font-semibold">Registrar Administrador</h2>
      <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-2 border rounded" required />
      <input type="email" placeholder="Correo" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border rounded" required />
      <div className='relative'>
        <input type={showPassword ? "text" : "password"} placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded" required />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
        >
          {showPassword ? <FaEye size={23} /> : <FaEyeSlash size={23} />}
        </button>
      </div>
      <select value={rol} onChange={(e) => setRol(e.target.value)}>
        <option value="admin">Admin</option>
        <option value="editor">Domiciliario</option>
        <option value="viewer">Community Manager</option>
      </select>
      {rol !== "admin" && (
        <div>
          {PERMISOS.map((perm) => (
            <label key={perm.id} style={{ display: "block" }}>
              <input
                type="checkbox"
                checked={selectedPerms.includes(perm.id)}
                onChange={() => togglePermiso(perm.id)}
              />
              {perm.label}
            </label>
          ))}
        </div>
      )}

      <button type="submit" className="bg-blue-600 text-white w-full p-2 rounded">Registrar</button>
    </form>
  );
};

export default RegisterAdmin;
