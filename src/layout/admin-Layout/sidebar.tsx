import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { paths } from "../../config/paths";
import logo from "../../assets/Logo.png";
import PromptSubmenu from "../../components/submenu/promptSubmenu";

const Sidebar: React.FC = () => {
  const location = useLocation();
  const pathname = location.pathname;
  const [isPromptSubmenuOpen, setIsPromptSubmenuOpen] = useState(false);

  const handlePromptSubmenuToggle = () => {
    setIsPromptSubmenuOpen(!isPromptSubmenuOpen);
  };

  const menuItems = [
    { name: "Dashboard", path: paths.app.dashboard.getHref(), icon: "fa-book" },
    { name: "Users", path: paths.app.users.getHref(), icon: "fa-user" },
    // { name: 'Tokens', path: paths.app.tokens.getHref(), icon: 'fa-coins' },
    { name: "Plans", path: paths.app.plans.root.getHref(), icon: "fa-list" },
    {
      name: "Chats",
      path: paths.app.chats.root.getHref(),
      icon: "fa-comments",
    },
  ];

  return (
    <aside className="h-screen w-full max-w-[230px] bg-white text-gray-800 fixed top-0 left-0 shadow-md z-50">
      <div className="p-2 pb-2 flex items-center gap-2 border-b border-gray-200">
        <img src={logo} alt="Logo" className="w-12 h-12" />
        <h2 className="text-lg font-bold text-gray-900">Adi Blonder</h2>
      </div>

      <nav className="mt-4 px-2 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all ${
                isActive
                  ? "bg-[#696CFF] text-white font-medium"
                  : "hover:bg-[#EAEAFF] hover:text-[#696CFF]"
              }`}
            >
              <i
                className={`fa ${item.icon} ${
                  isActive ? "text-white" : "text-[#696CFF]"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}

        {/* Prompts with Submenu */}
        <div className="relative">
          <div
            onClick={handlePromptSubmenuToggle}
            className={`flex items-center justify-between px-4 py-3 rounded-md transition-all cursor-pointer ${
              pathname.includes(paths.app.prompt.root.path)
                ? "bg-[#696CFF] text-white font-medium"
                : "hover:bg-[#EAEAFF] hover:text-[#696CFF]"
            }`}
          >
            <div className="flex items-center gap-3">
              <i
                className={`fa fa-edit ${
                  pathname.includes(paths.app.prompt.root.path)
                    ? "text-white"
                    : "text-[#696CFF]"
                }`}
              />
              <span>Prompts</span>
            </div>
            <i
              className={`fas fa-chevron-${
                isPromptSubmenuOpen ? "up" : "down"
              } text-sm ${
                pathname.includes(paths.app.prompt.root.path)
                  ? "text-white"
                  : "text-[#696CFF]"
              }`}
            />
          </div>

          {isPromptSubmenuOpen && (
            <div className="mt-1 ml-4 bg-gray-800 rounded-md shadow-lg border border-gray-700">
              <PromptSubmenu
                isOpen={isPromptSubmenuOpen}
                onToggle={handlePromptSubmenuToggle}
              />
            </div>
          )}
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;
