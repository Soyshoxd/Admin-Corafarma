import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const PrivateRoute = ({ children, permiso }) => {

  const { user, userData, loading } = useAuth();
  console.log("loading:", loading);
  console.log("user:", user);
  console.log("userData:", userData);

  if (loading) {
    console.log("Estoy cargando");
    return <p>Cargando...</p>;
  }

  if (!user) {
    console.log("No hay usuario");
    return <Navigate to="/login" replace />;
  }

  console.log("Llegué a validar permisos");

  if (
    permiso &&
    userData?.rol !== "admin" &&
    !userData?.permisos?.includes(permiso)
  ) {
    console.log("Bloqueando acceso");
    toast.error("No tienes permiso");

    return <Navigate to="/admin" replace />;
  }

  console.log("Acceso permitido");

  if (loading) return <p>Cargando...</p>;

  if (!user) return <Navigate to="/login" replace />;

  // 🔐 validar permisos
  if (permiso && userData?.rol !== 'admin' && !userData?.permisos?.includes(permiso)) {
    return (
      toast.error('No tienes permiso para acceder a esta página'),
      <Navigate to="/admin" replace />
    )
  }

  return children;
};

export default PrivateRoute;
