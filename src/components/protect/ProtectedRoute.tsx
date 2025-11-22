import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { paths } from '../../config/paths';
import type { JSX } from 'react';

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to={paths.auth.login.getHref()} replace />;
};

export default ProtectedRoute;
