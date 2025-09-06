import { useEffect, useMemo, useState } from "react";
import Card from "../../atoms/Card";
import Button from "../../atoms/Button";
import Input from "../../atoms/Input";
import CheckBox from "../../atoms/CheckBox";
import RadioList from "../../atoms/RadioList";
import Select from "../../atoms/Select";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../api/store/store";
import {
  getOperatingConditions,
  saveOperatingConditions,
  addOperatingCondition,
  updateOperatingCondition,
  OperatingConditionItem,
} from "../../../api/profile/operatingConditionsSlice";
import Toast from "../../atoms/Toast";

// Error types for better error handling
type ErrorType =
  | "NETWORK_ERROR"
  | "AUTH_ERROR"
  | "VALIDATION_ERROR"
  | "SERVER_ERROR"
  | "UNKNOWN_ERROR";

interface ErrorInfo {
  type: ErrorType;
  message: string;
  canRetry: boolean;
  action?: string;
}

// Type for error objects that might come from different sources
interface ApiError {
  message?: string;
  response?: {
    data?: {
      message?: string;
      error?: string;
    };
    status?: number;
  };
  status?: number;
}

const workingDaysOptions = [1, 2, 3, 4, 5] as const;
const dailyHoursOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const isWorkingDaysValue = (
  value: number
): value is (typeof workingDaysOptions)[number] | 0 => {
  return (
    value === 0 || (workingDaysOptions as readonly number[]).includes(value)
  );
};

const isDailyHoursValue = (
  value: number
): value is (typeof dailyHoursOptions)[number] | 0 => {
  return (
    value === 0 || (dailyHoursOptions as readonly number[]).includes(value)
  );
};

const workplaceOptions = ["完全リモート", "部分リモート", "完全出社"] as const;

type WorkplaceValue = (typeof workplaceOptions)[number] | "";

const isWorkplaceValue = (value: string): value is WorkplaceValue => {
  return (
    value === "" || (workplaceOptions as readonly string[]).includes(value)
  );
};

const OperatingConditions: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector(
    (state: RootState) => state.operatingConditions
  );

  const [isEditing, setIsEditing] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [localError, setLocalError] = useState<ErrorInfo | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const setEditing = (next: boolean) => {
    setIsEditing(next);

    // When starting to edit, ensure there's exactly one operating condition
    if (next && data.operatingConditions.length === 0) {
      const newCondition: OperatingConditionItem = {
        workingDaysPerWeek: 0,
        dailyOperatingHours: 0,
        operatingCost: {
          hourlyRate: undefined,
          monthlyPrice: undefined,
        },
        operatingHoursPreference: [],
        workplacePreference: "",
      };
      dispatch(addOperatingCondition(newCondition));
    }

    // Clear local errors when starting/stopping edit mode
    if (next) {
      setLocalError(null);
      setRetryCount(0);
    }

    window.dispatchEvent(
      new CustomEvent("profile:editing", {
        detail: { section: "operating", isEditing: next },
      })
    );
  };

  // Enhanced error parsing function with proper typing
  const parseError = (error: unknown): ErrorInfo => {
    // Handle different error types safely
    let errorString = "";

    if (typeof error === "string") {
      errorString = error;
    } else if (error && typeof error === "object") {
      const apiError = error as ApiError;
      errorString =
        apiError.message ||
        apiError.response?.data?.message ||
        apiError.response?.data?.error ||
        "";
    }

    if (
      errorString.includes("Network Error") ||
      errorString.includes("Failed to fetch")
    ) {
      return {
        type: "NETWORK_ERROR",
        message:
          "ネットワークエラーが発生しました。インターネット接続を確認してください。",
        canRetry: true,
        action: "再試行",
      };
    }

    if (errorString.includes("401") || errorString.includes("Unauthorized")) {
      return {
        type: "AUTH_ERROR",
        message: "認証エラーが発生しました。再度ログインしてください。",
        canRetry: false,
        action: "ログイン",
      };
    }

    if (
      errorString.includes("500") ||
      errorString.includes("Internal Server Error")
    ) {
      return {
        type: "SERVER_ERROR",
        message:
          "サーバーエラーが発生しました。しばらく時間をおいて再試行してください。",
        canRetry: true,
        action: "再試行",
      };
    }

    if (errorString.includes("Profile not found")) {
      return {
        type: "VALIDATION_ERROR",
        message:
          "稼働条件を設定する前に、基本プロフィール情報を作成してください。",
        canRetry: false,
        action: "基本情報設定",
      };
    }

    if (
      errorString.includes("Validation") ||
      errorString.includes("required")
    ) {
      return {
        type: "VALIDATION_ERROR",
        message:
          "入力内容に不備があります。すべての必須項目を確認してください。",
        canRetry: false,
        action: "入力確認",
      };
    }

    return {
      type: "UNKNOWN_ERROR",
      message: errorString || "予期しないエラーが発生しました。",
      canRetry: true,
      action: "再試行",
    };
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLocalError(null);
        await dispatch(getOperatingConditions()).unwrap();
        setRetryCount(0); // Reset retry count on success
      } catch (error) {
        console.error("Failed to fetch operating conditions:", error);
        const errorInfo = parseError(error);
        setLocalError(errorInfo);
      }
    };

    fetchData();
  }, [dispatch]);

  const canSave = useMemo(() => {
    if (data.operatingConditions.length === 0) return false;

    return data.operatingConditions.every((condition) => {
      const hasAnyCost = Boolean(
        (condition.operatingCost.hourlyRate &&
          condition.operatingCost.hourlyRate > 0) ||
          (condition.operatingCost.monthlyPrice &&
            condition.operatingCost.monthlyPrice > 0)
      );

      const hasValidHours = condition.operatingHoursPreference.length > 0;

      return (
        condition.workingDaysPerWeek > 0 &&
        condition.dailyOperatingHours > 0 &&
        hasAnyCost &&
        hasValidHours &&
        condition.workplacePreference !== ""
      );
    });
  }, [data]);

  const updateCondition = (
    index: number,
    updates: Partial<OperatingConditionItem>
  ) => {
    try {
      dispatch(updateOperatingCondition({ index, updates }));
    } catch (error) {
      console.error("Failed to update operating condition:", error);
      const errorInfo = parseError(error);
      setLocalError(errorInfo);
    }
  };

  const handleRetry = async () => {
    if (retryCount >= 3) {
      setLocalError({
        type: "NETWORK_ERROR",
        message:
          "複数回の再試行に失敗しました。ページを再読み込みしてください。",
        canRetry: false,
        action: "ページ再読み込み",
      });
      return;
    }

    setRetryCount((prev) => prev + 1);
    setLocalError(null);

    try {
      await dispatch(getOperatingConditions()).unwrap();
      setRetryCount(0);
    } catch (error) {
      const errorInfo = parseError(error);
      setLocalError(errorInfo);
    }
  };

  const handleSave = async () => {
    try {
      setLocalError(null);

      // Enhanced validation
      if (!canSave) {
        const missingFields: string[] = [];
        if (data.operatingConditions.length === 0) {
          missingFields.push("稼働条件");
        } else {
          data.operatingConditions.forEach((condition, index) => {
            if (condition.workingDaysPerWeek === 0)
              missingFields.push(`稼働条件${index + 1}: 週間稼働日数`);
            if (condition.dailyOperatingHours === 0)
              missingFields.push(`稼働条件${index + 1}: 日次稼働時間`);
            if (
              !condition.operatingCost.hourlyRate &&
              !condition.operatingCost.monthlyPrice
            ) {
              missingFields.push(`稼働条件${index + 1}: 稼働コスト`);
            }
            if (condition.operatingHoursPreference.length === 0) {
              missingFields.push(`稼働条件${index + 1}: 稼働時間`);
            }
            if (!condition.workplacePreference) {
              missingFields.push(`稼働条件${index + 1}: 勤務形態`);
            }
          });
        }

        const errorInfo: ErrorInfo = {
          type: "VALIDATION_ERROR",
          message: `以下の項目を入力してください: ${missingFields.join(", ")}`,
          canRetry: false,
          action: "入力確認",
        };

        setLocalError(errorInfo);
        setToastMessage(errorInfo.message);
        setToastType("error");
        setToastVisible(true);
        return;
      }

      // Save data without userId
      await dispatch(saveOperatingConditions(data)).unwrap();
      setEditing(false);
      setToastMessage("稼働条件が保存されました。");
      setToastType("success");
      setToastVisible(true);
      window.dispatchEvent(
        new CustomEvent("profile:saved", { detail: { section: "operating" } })
      );
    } catch (error) {
      console.error("Save error:", error);
      const errorInfo = parseError(error);
      setLocalError(errorInfo);
      setToastMessage(errorInfo.message);
      setToastType("error");
      setToastVisible(true);
    }
  };

  const handleErrorAction = () => {
    if (!localError) return;

    switch (localError.type) {
      case "NETWORK_ERROR":
        if (localError.action === "ページ再読み込み") {
          window.location.reload();
        } else {
          handleRetry();
        }
        break;
      case "AUTH_ERROR":
        // Redirect to login
        window.location.href = "/login";
        break;
      case "VALIDATION_ERROR":
        if (localError.action === "基本情報設定") {
          // Could dispatch an event to switch to basic info tab
          window.dispatchEvent(
            new CustomEvent("profile:switchTab", {
              detail: { tab: "basic-information" },
            })
          );
        }
        setLocalError(null);
        break;
      default:
        handleRetry();
    }
  };

  const displayError = localError || (error ? parseError(error) : null);

  return (
    <div className="space-y-6">
      <Toast
        type={toastType}
        message={toastMessage}
        isVisible={toastVisible}
        onClose={() => setToastVisible(false)}
        duration={5000}
      />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">稼働条件</h1>
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <Button
                onClick={() => {
                  setEditing(false);
                  setLocalError(null);
                }}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                キャンセル
              </Button>
              <Button
                onClick={handleSave}
                variant="primary"
                size="sm"
                disabled={loading || !canSave}
              >
                {loading ? "保存中..." : "保存"}
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setEditing(true)}
              variant="primary"
              size="sm"
            >
              編集
            </Button>
          )}
        </div>
      </div>

      {/* Enhanced Error Display */}
      {displayError && (
        <div
          className={`border rounded-lg p-4 ${
            displayError.type === "VALIDATION_ERROR"
              ? "bg-yellow-50 border-yellow-200"
              : "bg-red-50 border-red-200"
          }`}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0">
              {displayError.type === "VALIDATION_ERROR" ? (
                <svg
                  className="h-5 w-5 text-yellow-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5 text-red-400"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
            <div className="ml-3 flex-1">
              <h3
                className={`text-sm font-medium ${
                  displayError.type === "VALIDATION_ERROR"
                    ? "text-yellow-800"
                    : "text-red-800"
                }`}
              >
                {displayError.type === "VALIDATION_ERROR"
                  ? "入力確認が必要です"
                  : "エラーが発生しました"}
              </h3>
              <p
                className={`text-sm mt-1 ${
                  displayError.type === "VALIDATION_ERROR"
                    ? "text-yellow-800"
                    : "text-red-800"
                }`}
              >
                {displayError.message}
              </p>
              {displayError.canRetry && displayError.action && (
                <div className="mt-3">
                  <Button
                    onClick={handleErrorAction}
                    variant="outline"
                    size="sm"
                    className={`${
                      displayError.type === "VALIDATION_ERROR"
                        ? "text-yellow-600 border-yellow-300 hover:bg-yellow-50"
                        : "text-red-600 border-red-300 hover:bg-red-50"
                    }`}
                  >
                    {displayError.action}
                    {retryCount > 0 && ` (${retryCount}/3)`}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
            <p className="text-blue-800 text-sm">データを読み込み中...</p>
          </div>
        </div>
      )}

      <Card className="p-6 space-y-6">
        {/* Operating conditions list */}
        {data.operatingConditions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {loading ? "読み込み中..." : "稼働条件が設定されていません"}
          </div>
        ) : (
          data.operatingConditions.map((condition, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-lg p-4 space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium text-gray-900">稼働条件</h3>
              </div>

              {/* Working days per week */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  週間稼働日数 
                </label>
                <div
                  className={!isEditing ? "opacity-60 pointer-events-none" : ""}
                >
                  <Select<number>
                    value={condition.workingDaysPerWeek}
                    onChange={(val) => {
                      if (isEditing && isWorkingDaysValue(val)) {
                        updateCondition(index, {
                          workingDaysPerWeek: val,
                        });
                      }
                    }}
                    options={[
                      { value: 1, label: "1日" },
                      { value: 2, label: "2日" },
                      { value: 3, label: "3日" },
                      { value: 4, label: "4日" },
                      { value: 5, label: "5日" },
                    ]}
                    placeholder="稼働日数を選択"
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Daily operating hours */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  1日あたりの稼働時間 
                </label>
                <div
                  className={!isEditing ? "opacity-60 pointer-events-none" : ""}
                >
                  <Select<number>
                    value={condition.dailyOperatingHours}
                    onChange={(val) => {
                      if (isEditing && isDailyHoursValue(val)) {
                        updateCondition(index, {
                          dailyOperatingHours: val,
                        });
                      }
                    }}
                    options={[
                      { value: 1, label: "1時間" },
                      { value: 2, label: "2時間" },
                      { value: 3, label: "3時間" },
                      { value: 4, label: "4時間" },
                      { value: 5, label: "5時間" },
                      { value: 6, label: "6時間" },
                      { value: 7, label: "7時間" },
                      { value: 8, label: "8時間" },
                      { value: 9, label: "9時間" },
                      { value: 10, label: "10時間" },
                    ]}
                    placeholder="稼働時間を選択"
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Operating cost */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  稼働コスト{" "}
                  <span className="text-red-500">
                    * 時給または月額のいずれかが必須
                  </span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Input<number>
                      type="number"
                      placeholder="入力してください"
                      value={condition.operatingCost.hourlyRate || 0}
                      onChange={(e) =>
                        updateCondition(index, {
                          operatingCost: {
                            ...condition.operatingCost,
                            hourlyRate: Number(e.target.value),
                          },
                        })
                      }
                      disabled={!isEditing}
                    />
                    <span className="text-sm text-gray-600">円/時間</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input<number>
                      type="number"
                      placeholder="入力してください"
                      value={condition.operatingCost.monthlyPrice || 0}
                      onChange={(e) =>
                        updateCondition(index, {
                          operatingCost: {
                            ...condition.operatingCost,
                            monthlyPrice: Number(e.target.value),
                          },
                        })
                      }
                      disabled={!isEditing}
                    />
                    <span className="text-sm text-gray-600">万円/月</span>
                  </div>
                </div>
              </div>

              {/* Operating hours preference */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  稼働時間 
                </label>
                <div className="flex flex-col gap-2">
                  <label className="inline-flex items-center gap-2">
                    <CheckBox
                      checked={condition.operatingHoursPreference.includes(
                        "weekdaysDaytime"
                      )}
                      onChange={(e) => {
                        const current = condition.operatingHoursPreference;
                        const newPreference = e.target.checked
                          ? [...current, "weekdaysDaytime"]
                          : current.filter(
                              (item) => item !== "weekdaysDaytime"
                            );
                        updateCondition(index, {
                          operatingHoursPreference: newPreference,
                        });
                      }}
                      disabled={!isEditing}
                    />
                    <span>平日昼間</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <CheckBox
                      checked={condition.operatingHoursPreference.includes(
                        "weekdayNights"
                      )}
                      onChange={(e) => {
                        const current = condition.operatingHoursPreference;
                        const newPreference = e.target.checked
                          ? [...current, "weekdayNights"]
                          : current.filter((item) => item !== "weekdayNights");
                        updateCondition(index, {
                          operatingHoursPreference: newPreference,
                        });
                      }}
                      disabled={!isEditing}
                    />
                    <span>平日夜間</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <CheckBox
                      checked={condition.operatingHoursPreference.includes(
                        "weekendsAndHolidays"
                      )}
                      onChange={(e) => {
                        const current = condition.operatingHoursPreference;
                        const newPreference = e.target.checked
                          ? [...current, "weekendsAndHolidays"]
                          : current.filter(
                              (item) => item !== "weekendsAndHolidays"
                            );
                        updateCondition(index, {
                          operatingHoursPreference: newPreference,
                        });
                      }}
                      disabled={!isEditing}
                    />
                    <span>土日祝日</span>
                  </label>
                </div>
              </div>

              {/* Workplace */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  勤務形態 
                </label>
                <div
                  className={!isEditing ? "opacity-60 pointer-events-none" : ""}
                >
                  <RadioList
                    name={`workplace-${index}`}
                    options={[
                      { value: "完全リモート", label: "完全リモート" },
                      { value: "部分リモート", label: "部分リモート" },
                      { value: "完全出社", label: "完全出社" },
                    ]}
                    value={condition.workplacePreference}
                    onChange={(val) => {
                      if (!isEditing) return;
                      if (isWorkplaceValue(val)) {
                        updateCondition(index, {
                          workplacePreference: val,
                        });
                      }
                    }}
                    className=""
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
};

export default OperatingConditions;
