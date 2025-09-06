import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { GraduationCap, X } from "lucide-react";
import Card from "../../atoms/Card";
import Input from "../../atoms/Input";
import TextArea from "../../atoms/TextArea";
import Button from "../../atoms/Button";
import Toast from "../../atoms/Toast";
import DateInput from "../../atoms/DateInput";
import { EducationType } from "../../../types/profile/education";
import {
  selectEducationList,
  selectEducationHasChanges,
  selectEducationStatus,
  selectEducationError,
  addEducation as addEducationAction,
  updateEducation,
  deleteEducation,
  resetChanges,
  saveEducation,
  getEducation,
} from "../../../api/profile/educationSlice";
import { AppDispatch } from "../../../api/store/store";

const EducationBackground: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Redux selectors
  const education = useSelector(selectEducationList);
  const hasChanges = useSelector(selectEducationHasChanges);
  const saveStatus = useSelector(selectEducationStatus);
  const saveError = useSelector(selectEducationError);

  const [isEditing, setIsEditing] = useState(false);
  const setEditing = (next: boolean) => {
    setIsEditing(next);
    window.dispatchEvent(
      new CustomEvent("profile:editing", {
        detail: { section: "education", isEditing: next },
      })
    );
  };
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [editingEducationIndex, setEditingEducationIndex] = useState<
    number | null
  >(null);
  const [newEducation, setNewEducation] = useState<Omit<EducationType, "id">>({
    institution: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  // Load education data on component mount
  useEffect(() => {
    dispatch(getEducation());
  }, [dispatch]);

  const addEducation = () => {
    if (newEducation.institution && newEducation.degree && newEducation.field) {
      const newEntry: Omit<EducationType, "id"> = {
        ...newEducation,
      };
      dispatch(addEducationAction(newEntry as EducationType));
      setNewEducation({
        institution: "",
        degree: "",
        field: "",
        startDate: "",
        endDate: "",
        description: "",
      });
      setShowEducationModal(false);
    }
  };

  // ... existing code ...

  const handleSave = async () => {
    try {
      // Save education data directly without any ID manipulation
      await dispatch(saveEducation({ education: education })).unwrap();
      setEditing(false);
      setToastMessage("学歴背景が保存されました。");
      setToastVisible(true);
      window.dispatchEvent(
        new CustomEvent("profile:saved", { detail: { section: "education" } })
      );
    } catch (error) {
      console.error("Failed to save education:", error);
    }
  };

  // ... existing code ...

  const handleCancel = () => {
    dispatch(resetChanges());
    setEditing(false);
  };

  const removeEducation = (index: number) => {
    dispatch(deleteEducation(index));
  };

  const handleCloseModal = () => {
    setShowEducationModal(false);
    setEditingEducationIndex(null);
    setNewEducation({
      institution: "",
      degree: "",
      field: "",
      startDate: "",
      endDate: "",
      description: "",
    });
  };

  const getCurrentEducation = () => {
    if (editingEducationIndex !== null && education[editingEducationIndex]) {
      return education[editingEducationIndex];
    }
    return newEducation;
  };

  const updateCurrentEducation = (
    field: keyof Omit<EducationType, "id">,
    value: string
  ) => {
    if (editingEducationIndex !== null) {
      // Update existing education
      const updatedEducation = [...education];
      updatedEducation[editingEducationIndex] = {
        ...updatedEducation[editingEducationIndex],
        [field]: value,
      };
      dispatch(updateEducation(updatedEducation));
    } else {
      // Update new education
      setNewEducation((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  return (
    <Card className="p-6">
      <Toast
        type="success"
        message={toastMessage}
        isVisible={toastVisible}
        onClose={() => setToastVisible(false)}
        duration={3000}
      />
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5" />
          学歴背景
        </h2>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <Button
                onClick={() => setShowEducationModal(true)}
                variant="outline"
                size="sm"
              >
                学歴を追加
              </Button>
              <Button onClick={handleCancel} variant="outline" size="sm">
                キャンセル
              </Button>
              <Button
                onClick={handleSave}
                variant="primary"
                size="sm"
                disabled={!hasChanges || saveStatus === "loading"}
              >
                {saveStatus === "loading" ? "保存中..." : "変更を保存"}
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

      {saveError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">
            {saveError.includes("Profile not found")
              ? "学歴背景を追加する前に、基本プロフィール情報を作成してください。"
              : saveError}
          </p>
        </div>
      )}

      <div className="space-y-4">
        {education.map((edu, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {edu.institution}
                </h3>
                <p className="text-gray-600">
                  {edu.degree} in {edu.field}
                </p>
                <p className="text-sm text-gray-500">
                  {edu.startDate} - {edu.endDate || "Present"}
                </p>
                {edu.description && (
                  <p className="text-gray-700 mt-2">{edu.description}</p>
                )}
              </div>
              {isEditing && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingEducationIndex(index);
                      setShowEducationModal(true);
                    }}
                    className="text-blue-600 hover:text-blue-800 p-1"
                    title="学歴を編集"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => removeEducation(index)}
                    className="text-red-600 hover:text-red-800 p-1"
                    title="学歴を削除"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {education.length === 0 && (
          <p className="text-gray-500 text-center py-4">
            学歴がまだ追加されていません。
          </p>
        )}
      </div>

      {/* Education Modal */}
      {showEducationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingEducationIndex !== null ? "学歴を編集" : "学歴を追加"}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700 text-xl"
                aria-label="モーダルを閉じる"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <Input
                label="学校名"
                value={getCurrentEducation().institution}
                onChange={(e) =>
                  updateCurrentEducation("institution", e.target.value)
                }
                placeholder="学校名を入力"
              />
              <Input
                label="学位"
                value={getCurrentEducation().degree}
                onChange={(e) =>
                  updateCurrentEducation("degree", e.target.value)
                }
                placeholder="例：学士、修士、博士"
              />
              <Input
                label="専攻分野"
                value={getCurrentEducation().field}
                onChange={(e) =>
                  updateCurrentEducation("field", e.target.value)
                }
                placeholder="例：コンピュータサイエンス、ビジネス"
              />
              <div className="grid grid-cols-2 gap-4">
                <DateInput
                  label="開始日"
                  value={getCurrentEducation().startDate}
                  onChange={(e) =>
                    updateCurrentEducation("startDate", e.target.value)
                  }
                  showCurrentData={true}
                />
                <DateInput
                  label="終了日"
                  value={getCurrentEducation().endDate}
                  onChange={(e) =>
                    updateCurrentEducation("endDate", e.target.value)
                  }
                  showCurrentData={true}
                />
              </div>
              <TextArea
                label="説明（任意）"
                value={getCurrentEducation().description}
                onChange={(e) =>
                  updateCurrentEducation("description", e.target.value)
                }
                rows={3}
                placeholder="学歴についての追加詳細..."
              />
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <Button onClick={handleCloseModal} variant="outline" size="sm">
                キャンセル
              </Button>
              <Button
                onClick={() => {
                  if (editingEducationIndex !== null) {
                    // Update existing education
                    const currentEdu = getCurrentEducation();
                    if (
                      currentEdu.institution &&
                      currentEdu.degree &&
                      currentEdu.field
                    ) {
                      setEditingEducationIndex(null);
                      setShowEducationModal(false);
                    }
                  } else {
                    // Add new education
                    addEducation();
                  }
                }}
                variant="primary"
                size="sm"
                disabled={
                  !getCurrentEducation().institution ||
                  !getCurrentEducation().degree ||
                  !getCurrentEducation().field
                }
              >
                {editingEducationIndex !== null ? "学歴を更新" : "学歴を追加"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default EducationBackground;
