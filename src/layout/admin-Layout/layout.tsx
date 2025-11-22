import React from 'react';
import Header from './header';
import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './sidebar';
import { getAdminToken } from '../../utils/storage';
import { paths } from '../../config/paths';

const Layout: React.FC = () => {
  const token = getAdminToken()
  if(!token) return <Navigate to={paths.auth.login.getHref()} />
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1 ml-64">
        <Header />
        <main className="mt-16 p-6 bg-gray-300 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
