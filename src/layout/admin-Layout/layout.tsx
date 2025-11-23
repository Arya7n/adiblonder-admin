import React from "react";
import Header from "./header";
import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "./sidebar";
import { getAdminToken } from "../../utils/storage";
import { paths } from "../../config/paths";
// import Breadcrumbs from '../../components/ui/Breadcrumbs';

const Layout: React.FC = () => {
  const token = getAdminToken();
  if (!token) return <Navigate to={paths.auth.login.getHref()} />;
  return (
    <div className=" min-h-screen">
      <Sidebar />
      <div className="flex flex-col flex-1 ml-0 md:ml-58">
        <Header />
        <main className="mt-16 p-6 bg-[#F6F6FF] flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
