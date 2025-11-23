import React from "react";
import Navbar from "./navbar";

const Header: React.FC = () => {
  return (
    <header className="fixed top-0 left-58 right-0 h-16 bg-white  shadow-lg flex items-center px-6 z-10">
      <Navbar />
    </header>
  );
};

export default Header;
