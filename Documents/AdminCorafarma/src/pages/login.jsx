import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { auth, db } from '../firebase/firebase-server';
import ThemeToggle from '../components/ThemeToggle';
import { FaEye, FaEyeSlash } from "react-icons/fa";


const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // 1. Buscar usuario por nombre en la colección 'user-admin'
      const q = query(collection(db, 'user-admin'), where('username', '==', username));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast.error('Usuario no encontrado o no autorizado');
        return;
      }

      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();


      // 3. Iniciar sesión con el email obtenido
      await signInWithEmailAndPassword(auth, userData.email, password);
      localStorage.setItem('userData', JSON.stringify(userData));
      toast.success('Inicio de sesión exitoso');
      navigate('/admin');
    } catch (error) {
      console.error(error);

      if (error.code === "auth/invalid-credential") {
        toast.error("Correo o contraseña incorrectos");
      } else {
        toast.error("Error al iniciar sesión");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors relative">
      {/* Botón de toggle tema en la esquina superior derecha */}
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <form onSubmit={handleLogin} className="p-8 border border-gray-300 dark:border-gray-600 rounded-lg w-full max-w-sm space-y-4 bg-white dark:bg-gray-800 shadow-lg">
        <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white">Iniciar Sesión</h2>
        <input
          type="text"
          placeholder="Nombre de usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        <div className='relative'>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          >
            {showPassword ? <FaEye size={23} /> : <FaEyeSlash size={23} />}
          </button>
        </div>
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold transition-colors">
          Entrar
        </button>
      </form>
    </div>
  );
};

export default Login;
