import React from "react";
import Button from "../../../atoms/Button";
import Input from "../../../atoms/Input";
import { X } from "lucide-react";

interface YearsInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (itemsWithYears: { name: string; years: string }[]) => void;
  items: { name: string; years: string }[];
  onUpdateYears: (index: number, years: string) => void;
  title: string;
}

const YearsInputModal: React.FC<YearsInputModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  items,
  onUpdateYears,
  title,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-2xl mx-4 overflow-hidden shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={item.name + idx}
                className="grid grid-cols-3 gap-3 items-center"
              >
                <div className="col-span-2 text-sm text-gray-900">
                  {item.name}
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    value={item.years}
                    onChange={(e) => onUpdateYears(idx, e.target.value)}
                    placeholder="0"
                    min="0"
                  />
                  <span className="text-sm text-gray-600">年</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            キャンセル
          </Button>
          <Button size="sm" onClick={() => onConfirm(items)}>
            保存
          </Button>
        </div>
      </div>
    </div>
  );
};

export default YearsInputModal;
