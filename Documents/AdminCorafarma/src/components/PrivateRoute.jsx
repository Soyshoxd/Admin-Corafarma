import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import LoadingScreen from './LoadingScreen';

const PrivateRoute = ({ children, permiso }) => {
  const { user, userData, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!userData) {
    return <LoadingScreen />;
  }

  if (
    permiso &&
    userData.rol !== "admin" &&
    !userData.permisos?.includes(permiso)
  ) {
    toast.error("No tienes permiso");
    return <Navigate to="/admin" replace />;
  }

  return children;
};

export default PrivateRoute;
