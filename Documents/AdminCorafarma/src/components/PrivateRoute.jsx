import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

const PrivateRoute = ({ children, permiso }) => {

  const { user, userData, loading } = useAuth();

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
