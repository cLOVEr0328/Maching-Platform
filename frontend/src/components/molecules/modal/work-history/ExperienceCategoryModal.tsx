import React from "react";
import Button from "../../../atoms/Button";

interface ExperienceCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedJobs: string[];
  onToggleJob: (job: string) => void;
  categoryGroups: Array<{
    title: string;
    options: string[];
  }>;
  expandedGroups: Record<string, boolean>;
  onToggleGroup: (title: string) => void;
  title?: string;
  maxSelections?: number;
}

const ExperienceCategoryModal: React.FC<ExperienceCategoryModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  selectedJobs,
  onToggleJob,
  categoryGroups,
  expandedGroups,
  onToggleGroup,
  title = "経験カテゴリを選択",
  maxSelections = 5,
}) => {
  const handleToggleCategory = (category: string) => {
    if (selectedJobs.includes(category)) {
      onToggleJob(category);
    } else if (selectedJobs.length < maxSelections) {
      onToggleJob(category);
    }
  };

  const handleClose = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-4xl mx-4 overflow-hidden shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            {title}{" "}
            <span className="text-gray-500 text-sm">
              (最大 {maxSelections} 件)
            </span>
          </h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={handleClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
          <div className="space-y-4">
            {categoryGroups.map((group) => (
              <div
                key={group.title}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => onToggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100"
                >
                  <span className="text-sm font-semibold text-gray-800">
                    {group.title}
                  </span>
                  <span className="text-gray-500 text-xs">
                    {expandedGroups[group.title] ? "非表示" : "表示"}
                  </span>
                </button>
                {expandedGroups[group.title] && (
                  <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                    {group.options.length === 0 && (
                      <p className="text-sm text-gray-500">
                        現在選択肢はありません。
                      </p>
                    )}
                    {group.options.map((option) => (
                      <label key={option} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedJobs.includes(option)}
                          onChange={() => handleToggleCategory(option)}
                          disabled={
                            !selectedJobs.includes(option) &&
                            selectedJobs.length >= maxSelections
                          }
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-800">{option}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            選択数: {selectedJobs.length}/{maxSelections}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={handleClose}>
              キャンセル
            </Button>
            <Button size="sm" onClick={onConfirm}>
              次へ
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceCategoryModal;
