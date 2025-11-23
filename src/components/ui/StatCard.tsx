// import React from 'react';

// interface StatCardProps {
//   title: string;
//   value: number | string;
//   className?: string;
//   onClick?: () => void;
// }

// const StatCard: React.FC<StatCardProps> = ({ title, value, className = '', onClick }) => {
//   return (
//     <div
//       onClick={onClick}
//       className={`cursor-pointer transition-transform transform hover:scale-[1.02] active:scale-[0.98] ${className}`}
//     >
//       <div className="rounded-2xl bg-gradient-to-br from-[#f0f4ff] to-[#dfe6ff] shadow-md hover:shadow-lg transition-all p-6">
//         <h4 className="text-sm font-semibold text-gray-500">{title}</h4>
//         <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
//       </div>
//     </div>
//   );
// };

// export default StatCard;

import React, { useEffect, useRef, useState } from "react";

interface StatCardProps {
  title: string;
  value: number | string;
  className?: string;
  onClick?: () => void;
  duration?: number; // optional animation duration in ms
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  className = "",
  onClick,
  duration = 1000,
}) => {
  const [animatedValue, setAnimatedValue] = useState<number>(0);
  const frameRef = useRef<number>(0);

  const isNumber = typeof value === "number";

  useEffect(() => {
    if (!isNumber) return; // skip animation for non-numeric values

    const start = performance.now();
    const target = value as number;

    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      setAnimatedValue(Math.floor(progress * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [value, duration, isNumber]);

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer transition-transform rounded-2xl transform hover:scale-[1.02] active:scale-[0.98] ${className}`}
    >
      <div className="rounded-2xl bg-gradient-to-br from-[#f0f4ff] to-[#dfe6ff] shadow-md hover:shadow-lg transition-all p-6">
        <h4 className="text-sm font-semibold text-gray-500">{title}</h4>
        <p className="text-3xl font-bold text-gray-900 mt-2 transition-all duration-200">
          {isNumber ? animatedValue.toLocaleString() : value}
        </p>
      </div>
    </div>
  );
};

export default StatCard;
