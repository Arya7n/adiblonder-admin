import React from "react";

interface Switcher9Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const Switcher9: React.FC<Switcher9Props> = ({ checked, onChange }) => {
  const handleCheckboxChange = () => {
    onChange(!checked);
  };

  return (
    <label className="flex cursor-pointer select-none justify-center">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={handleCheckboxChange}
          className="sr-only"
        />
        {/* Track */}
        <div className="h-1.5 w-6 rounded-full bg-gray-300 shadow-inner"></div>
        {/* Thumb */}
        <div
          className={`
        absolute left-0 -top-0.5 h-2.5 w-3.5 rounded-full transition duration-200
        ${checked ? "translate-x-4 bg-blue-800" : "bg-red-500"}
      `}
        ></div>
      </div>
    </label>
  );
};

export default Switcher9;
