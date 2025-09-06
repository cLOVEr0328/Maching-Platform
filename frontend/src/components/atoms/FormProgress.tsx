interface FormProgressProps {
  percentage: number;
  completedFields: number;
  totalFields: number;
  className?: string;
}

const FormProgress = ({
  percentage,
  completedFields,
  totalFields,
  className = "",
}: FormProgressProps) => {
  const getProgressColor = (percent: number) => {
    if (percent < 30) return "from-red-400 to-red-600";
    if (percent < 60) return "from-amber-400 to-orange-500";
    if (percent < 90) return "from-red-500 to-amber-500";
    return "from-red-600 to-amber-600";
  };

  const getProgressText = (percent: number) => {
    if (percent < 30) return "開始しましょう";
    if (percent < 60) return "順調です";
    if (percent < 90) return "もう少しです";
    return "ほぼ完了";
  };

  return (
    <div
      className={`bg-gradient-to-br from-white via-red-50/40 to-amber-50/60 p-6 rounded-2xl border border-red-200/50 shadow-lg backdrop-blur-sm ${className}`}
      style={{
        boxShadow:
          "0 8px 32px rgba(220, 38, 38, 0.15), 0 4px 16px rgba(245, 158, 11, 0.1)",
      }}
    >
      <div className="flex flex-row items-center justify-between mb-4">
        <div className="flex flex-row items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-amber-500 rounded-full flex items-center justify-center shadow-lg">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="flex flex-col items-start">
            <h3 className="text-lg font-bold text-gray-800 tracking-wide">
              フォーム進捗
            </h3>
            <p className="text-sm text-gray-700 font-medium">
              {getProgressText(percentage)}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="text-3xl font-bold bg-gradient-to-r from-red-600 to-amber-600 bg-clip-text text-transparent">
            {percentage}%
          </div>
          <div className="text-xs text-gray-600 font-medium">
            {completedFields}/{totalFields} 項目完了
          </div>
        </div>
      </div>

      <div className="flex flex-col space-y-3">
        <div className="flex flex-row items-center justify-between text-sm">
          <span className="text-gray-600">完了度</span>
          <span className="font-medium text-gray-800">{percentage}%</span>
        </div>

        <div className="relative">
          <div className="w-full bg-red-100 rounded-full h-4 overflow-hidden shadow-inner">
            <div
              className={`h-full bg-gradient-to-r ${getProgressColor(
                percentage
              )} rounded-full transition-all duration-500 ease-out relative shadow-lg`}
              style={{ width: `${percentage}%` }}
            >
              <div className="absolute inset-0 bg-white opacity-30 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Progress milestones */}
          <div className="flex flex-row justify-between mt-2 text-xs text-gray-500">
            <span className={percentage >= 25 ? "text-red-600 font-bold" : ""}>
              25%
            </span>
            <span className={percentage >= 50 ? "text-red-600 font-bold" : ""}>
              50%
            </span>
            <span className={percentage >= 75 ? "text-red-600 font-bold" : ""}>
              75%
            </span>
            <span
              className={percentage >= 100 ? "text-amber-600 font-bold" : ""}
            >
              100%
            </span>
          </div>
        </div>

        {percentage === 100 && (
          <div className="flex flex-row items-center gap-2 text-amber-700 bg-gradient-to-r from-amber-50 to-red-50 p-3 rounded-lg border border-amber-200 shadow-sm">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <span className="text-sm font-bold">
              すべての必須項目が完了しました！
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormProgress;
