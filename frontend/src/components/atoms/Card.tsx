import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
}

const Card: React.FC<CardProps> = ({
  children,
  className = "",
  padding = "md",
}) => {
  const paddingClasses = {
    sm: "p-3",
    md: "p-6",
    lg: "p-9",
  };

  return (
    <div
      className={`flex flex-col bg-gradient-to-br from-white via-red-50/30 to-amber-50/40 rounded-2xl shadow-lg border border-red-100/50 backdrop-blur-sm ${paddingClasses[padding]} ${className}`}
      style={{
        boxShadow:
          "0 8px 32px rgba(220, 38, 38, 0.1), 0 4px 16px rgba(245, 158, 11, 0.05)",
      }}
    >
      {children}
    </div>
  );
};

export default Card;
