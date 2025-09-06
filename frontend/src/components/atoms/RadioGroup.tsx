import React from "react";

interface RadioOption {
  value: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  className = "",
}) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer block">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={(e) => onChange?.(e.target.value)}
            className="sr-only peer"
          />
          <div className="border-2 border-gray-200 rounded-xl p-6 text-center hover:border-green-500 transition-all duration-200 peer-checked:border-green-500 peer-checked:bg-white peer-checked:shadow-lg">
            {option.icon && (
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                {option.icon}
              </div>
            )}
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {option.label}
            </h3>
            {option.description && (
              <p className="text-sm text-gray-600">{option.description}</p>
            )}
          </div>
        </label>
      ))}
    </div>
  );
};

export default RadioGroup;
