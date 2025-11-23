import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  labelClassName?: string;
}

const Input: React.FC<InputProps> = ({
  label,
  labelClassName = "",
  ...props
}) => (
  <div className="flex flex-col">
    <label className={`mb-1 font-semibold ${labelClassName}`}>{label}</label>
    <input
      {...props}
      className={`p-2 rounded bg-white/20 border border-white/30 text-white focus:outline-none focus:ring focus:border-white ${props.className}`}
    />
  </div>
);

export default Input;
