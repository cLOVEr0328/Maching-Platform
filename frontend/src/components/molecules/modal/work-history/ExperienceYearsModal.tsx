import { ArrowLeft } from "lucide-react";
import Button from "../../../atoms/Button";
import Input from "../../../atoms/Input";

interface JobWithYears {
  job: string;
  years: string;
}

interface ExperienceYearsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
  jobsWithYears: JobWithYears[];
  onYearsChange: (job: string, years: string) => void;
  onConfirm: () => void;
}

const ExperienceYearsModal: React.FC<ExperienceYearsModalProps> = ({
  isOpen,
  onClose,
  onBack,
  jobsWithYears,
  onYearsChange,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl w-full max-w-4xl mx-4 overflow-hidden shadow-2xl">
        <div className="px-6 pt-5 pb-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-gray-500 hover:text-gray-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-semibold text-gray-900">
              経験年数を入力
            </h3>
          </div>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="px-6 py-4">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    経験職種
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700">
                    経験年数
                  </th>
                </tr>
              </thead>
              <tbody>
                {jobsWithYears.map((jobWithYears, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-800">
                      {jobWithYears.job}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={
                            jobWithYears.years === "経験年数を選択"
                              ? ""
                              : jobWithYears.years
                          }
                          onChange={(e) =>
                            onYearsChange(jobWithYears.job, e.target.value)
                          }
                          placeholder="0"
                          className="w-20"
                        />
                        <span className="text-sm text-gray-600">年</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <Button variant="outline" size="sm" onClick={onBack}>
            戻る
          </Button>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onClose}>
              キャンセル
            </Button>
            <Button size="sm" onClick={onConfirm}>
              作成
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceYearsModal;
