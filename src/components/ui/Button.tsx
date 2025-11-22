import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, className = '', ...props }) => (
  <button
    {...props}
    className={`bg-[#696CFF] text-white font-bold py-2 px-4 rounded transition duration-200 ${className}`}
  >
    {children}
  </button>
);

export default Button;
