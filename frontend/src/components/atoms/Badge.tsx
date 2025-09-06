import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "required" | "optional";
  className?: string;
}

const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "optional",
  className = "",
}) => {
  const baseClasses =
    "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium";

  const variantClasses = {
    required: "bg-red-100 text-red-600",
    optional: "bg-gray-100 text-gray-500",
  };

  return (
    <span className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
