import { useState } from "react";
import Button from "../../atoms/Button";
import CheckBox from "../../atoms/CheckBox";
import { BUSINESS_AREA_GROUPS } from "../../../constants/profileOptions";

interface BusinessAreaModalProps {
  isOpen: boolean;
  onClose: () => void;
  selected: string[];
  onToggle: (option: string) => void;
}

const businessAreaGroups = BUSINESS_AREA_GROUPS;

const BusinessAreaModal: React.FC<BusinessAreaModalProps> = ({
  isOpen,
  onClose,
  selected,
  onToggle,
}) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    businessAreaGroups.forEach((g) => (init[g.title] = false));
    return init;
  });

  const toggleGroup = (title: string) =>
    setExpanded((prev) => ({ ...prev, [title]: !prev[title] }));

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 overflow-hidden">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            事業分野を選択
          </h3>
        </div>

        <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
          <div className="space-y-3">
            {businessAreaGroups.map((group) => (
              <div
                key={group.title}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100"
                >
                  <span className="text-sm font-semibold text-gray-800">
                    {group.title}
                  </span>
                  <span className="text-gray-500 text-xs">
                    {expanded[group.title] ? "非表示" : "表示"}
                  </span>
                </button>
                {expanded[group.title] && (
                  <div className="p-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {group.options.map((opt) => (
                        <CheckBox
                          key={opt}
                          id={`ba-${group.title}-${opt}`}
                          name={`ba-${group.title}`}
                          label={opt}
                          checked={selected.includes(opt)}
                          onChange={() => onToggle(opt)}
                          className="items-start"
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {null}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <Button onClick={onClose} variant="outline" size="sm">
            閉じる
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BusinessAreaModal;
