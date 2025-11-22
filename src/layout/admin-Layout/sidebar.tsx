import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { paths } from '../../config/paths';
import logo from "../../assets/Logo.png"

const Sidebar: React.FC = () => {
  const location = useLocation();
  const pathname = location.pathname;

  const menuItems = [
    { name: 'Users', path: paths.app.users.getHref(), icon: 'fa-solid fa-user' },
    { name: 'Chats', path: paths.app.chats.root.getHref(), icon: 'fa-solid fa-comments' },
  ];

  return (
    <aside className="h-screen w-64 bg-gray-900 text-white p-6 fixed top-0 left-0 shadow-lg">
      <div className="mb-10">
      <div className="flex items-center h-8 justify-start mb-5 ">
        <img src={logo} alt="Logo" width={60} height={10} /><h2 className='font-bold text-xl ml-2 text-white'>Admin</h2>
      </div>
      </div>
      <nav className="space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 rounded-md transition-all ${
                isActive
                  ? 'bg-white text-gray-900 font-semibold shadow'
                  : 'hover:bg-white hover:text-gray-900'
              }`}
            >
              <i className={`${item.icon}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
