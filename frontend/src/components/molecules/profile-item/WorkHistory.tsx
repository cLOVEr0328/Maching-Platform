import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Card from "../../atoms/Card";
import Button from "../../atoms/Button";
import Input from "../../atoms/Input";
import TextArea from "../../atoms/TextArea";
import CheckBox from "../../atoms/CheckBox";
import Select from "../../atoms/Select";
import { Edit3, Trash2, Plus, Search } from "lucide-react";
import ExperienceYearsModal from "../modal/work-history/ExperienceYearsModal";
import ExperienceCategoryModal from "../modal/work-history/ExperienceCategoryModal";
import {
  selectExperiencedOccupations,
  selectCompanyExperiences,
  selectExperienceStatus,
  selectExperienceError,
  updateExperiencedOccupations,
  addCompanyExperience,
  updateCompanyExperience,
  deleteCompanyExperience,
  resetChanges,
  saveExperience,
  getExperience,
  WorkExperience,
} from "../../../api/profile/experienceSlice";
import { AppDispatch } from "../../../api/store/store";
import Toast from "../../atoms/Toast";
import {
  JOB_CATEGORY_GROUPS,
  YEARS_LIST,
  MONTHS_LIST,
} from "../../../constants/jobCategories";

const CATEGORY_GROUPS = JOB_CATEGORY_GROUPS;

const WorkHistory: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();

  // Redux selectors
  const experiencedOccupations = useSelector(selectExperiencedOccupations);
  const companyExperiences = useSelector(selectCompanyExperiences);
  const saveStatus = useSelector(selectExperienceStatus);
  const saveError = useSelector(selectExperienceError);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
  const [selectedJobs, setSelectedJobs] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {
      デザイナー: true,
      "イラストレーター・漫画家": true,
      クリエイター: true,
      エンジニア: true,
    }
  );

  // Company Experience states
  const [searchTerm, setSearchTerm] = useState("");

  const years = YEARS_LIST();
  const months = MONTHS_LIST;

  // Load experience data on component mount
  useEffect(() => {
    dispatch(getExperience());
  }, [dispatch]);

  // Initialize selected jobs from Redux state when component mounts
  useEffect(() => {
    if (experiencedOccupations.length > 0) {
      setSelectedJobs(experiencedOccupations.map((job) => job.job));
    }
  }, [experiencedOccupations]);

  const toggleGroup = (title: string) =>
    setExpandedGroups((prev) => ({ ...prev, [title]: !prev[title] }));

  const handleToggleJob = (job: string) => {
    setSelectedJobs((prev) =>
      prev.includes(job) ? prev.filter((j) => j !== job) : [...prev, job]
    );
  };

  const handleClear = () => {
    setSelectedJobs([]);
    dispatch(updateExperiencedOccupations([]));
  };

  const handleNext = () => {
    // Convert selected jobs to jobs with years
    const newJobsWithYears = selectedJobs.map((job) => ({
      job,
      years: "",
    }));
    dispatch(updateExperiencedOccupations(newJobsWithYears));
    setIsModalOpen(false);
    setIsYearsModalOpen(true);
  };

  const handleYearsChange = (job: string, years: string) => {
    const updatedOccupations = experiencedOccupations.map((item) =>
      item.job === job ? { ...item, years } : item
    );
    dispatch(updateExperiencedOccupations(updatedOccupations));
  };

  const handleConfirmYears = () => {
    setIsYearsModalOpen(false);
  };

  const handleBackToJobs = () => {
    setIsYearsModalOpen(false);
    setIsModalOpen(true);
  };

  const handleDeleteJob = (jobToDelete: string, index: number) => {
    // Remove from experiencedOccupations
    const updatedOccupations = experiencedOccupations.filter(
      (_, i) => i !== index
    );
    dispatch(updateExperiencedOccupations(updatedOccupations));

    // Remove from selectedJobs to unselect in modal
    setSelectedJobs((prev) => prev.filter((job) => job !== jobToDelete));
  };

  // Company Experience functions
  const handleAddCompanyExperience = () => {
    const newExperience: WorkExperience = {
      isFreelancer: false,
      department: "",
      startYear: "",
      startMonth: "",
      endYear: "",
      endMonth: "",
      isOngoing: false,
      position: "",
      description: "",
    };
    dispatch(addCompanyExperience(newExperience));
  };

  const handleDeleteCompanyExperience = (index: number) => {
    dispatch(deleteCompanyExperience(index));
  };

  const handleUpdateCompanyExperience = (
    index: number,
    field: keyof WorkExperience,
    value: string | boolean
  ) => {
    dispatch(updateCompanyExperience({ index, field, value }));
  };

  const filteredCompanyExperiences = companyExperiences.filter(
    (exp) =>
      exp.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [isEditing, setIsEditing] = useState(false);
  const setEditing = (next: boolean) => {
    setIsEditing(next);
    window.dispatchEvent(
      new CustomEvent("profile:editing", {
        detail: { section: "work", isEditing: next },
      })
    );
  };
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Check if profile has any meaningful data
  const hasProfileData = () => {
    return experiencedOccupations.length > 0 || companyExperiences.length > 0;
  };

  const handleSave = async () => {
    try {
      await dispatch(
        saveExperience({
          experiencedOccupations,
          companyExperiences,
        })
      ).unwrap();
      setEditing(false);
      setToastMessage("作業履歴が保存されました。");
      setToastVisible(true);
      window.dispatchEvent(
        new CustomEvent("profile:saved", { detail: { section: "work" } })
      );
    } catch (error) {
      console.error("Failed to save experience:", error);
    }
  };

  const handleCancel = () => {
    dispatch(resetChanges());
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <Toast
        type="success"
        message={toastMessage}
        isVisible={toastVisible}
        onClose={() => setToastVisible(false)}
        duration={3000}
      />
      {/* Header with Edit/Save Buttons */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {hasProfileData() ? "作業履歴" : "作業履歴を作成"}
        </h1>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <Button onClick={handleCancel} variant="outline" size="sm">
                キャンセル
              </Button>
              <Button
                onClick={handleSave}
                variant="primary"
                size="sm"
                disabled={saveStatus === "loading"}
              >
                {saveStatus === "loading"
                  ? "保存中..."
                  : hasProfileData()
                  ? "変更を保存"
                  : "プロフィールを作成"}
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setEditing(true)}
              variant="primary"
              size="sm"
            >
              {hasProfileData() ? "編集" : "作成"}
            </Button>
          )}
        </div>
      </div>

      {saveError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">
            {saveError.includes("Profile not found")
              ? "基本プロフィール情報を作成してから作業履歴を追加してください。"
              : saveError}
          </p>
        </div>
      )}

      {/* Experienced Occupations Section */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">経験職種</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={`p-2 rounded-full ${
                isEditing
                  ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                  : "bg-gray-50 text-gray-400 cursor-not-allowed"
              }`}
              onClick={() => isEditing && setIsModalOpen(true)}
              disabled={!isEditing}
              aria-label="Edit experienced occupation"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            {experiencedOccupations.length > 0 && (
              <button
                type="button"
                className={`p-2 rounded-full ${
                  isEditing
                    ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    : "bg-gray-50 text-gray-400 cursor-not-allowed"
                }`}
                onClick={() => isEditing && handleClear()}
                disabled={!isEditing}
                aria-label="Delete experienced occupation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {experiencedOccupations.length > 0 ? (
          <div className="space-y-3">
            {experiencedOccupations.map((jobWithYears, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0"
              >
                <div className="flex-1">
                  <div className="text-lg font-medium text-blue-500">
                    {jobWithYears.job}
                  </div>
                  {jobWithYears.years && jobWithYears.years !== "" && (
                    <div className="text-md text-gray-600 mt-1">
                      経験年数: {jobWithYears.years}年
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={`p-2 rounded-full ${
                      isEditing
                        ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                        : "bg-gray-50 text-gray-400 cursor-not-allowed"
                    }`}
                    onClick={() => isEditing && setIsModalOpen(true)}
                    disabled={!isEditing}
                    aria-label="Edit this occupation"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    className={`p-2 rounded-full ${
                      isEditing
                        ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                        : "bg-gray-50 text-gray-400 cursor-not-allowed"
                    }`}
                    onClick={() =>
                      isEditing && handleDeleteJob(jobWithYears.job, index)
                    }
                    disabled={!isEditing}
                    aria-label="Delete this occupation"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">
            経験職種が追加されていません。
          </p>
        )}

        <hr className="my-4" />

        <Button
          onClick={() => setIsModalOpen(true)}
          variant="outline"
          size="sm"
          disabled={!isEditing}
          className={!isEditing ? "opacity-50 cursor-not-allowed" : ""}
        >
          + 職種と経験年数を変更
        </Button>
      </Card>

      {/* Company Experience Section */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">会社経験</h2>
        </div>

        {/* Search Section */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="経験を検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Company Experiences List */}
        {filteredCompanyExperiences.map((experience, index) => (
          <Card key={index} className="p-6 mb-4">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">詳細項目</h3>
              <button
                onClick={() => handleDeleteCompanyExperience(index)}
                className={`p-2 rounded-full ${
                  isEditing
                    ? "bg-gray-100 hover:bg-gray-200 text-gray-700"
                    : "bg-gray-50 text-gray-400 cursor-not-allowed"
                }`}
                disabled={!isEditing}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Freelancer Checkbox */}
              <CheckBox
                id={`freelancer-${index}`}
                checked={experience.isFreelancer}
                onChange={(e) =>
                  handleUpdateCompanyExperience(
                    index,
                    "isFreelancer",
                    e.target.checked
                  )
                }
                label="個人事業主・フリーランス"
                disabled={!isEditing}
              />

              {/* Department/Project */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  部署・プロジェクト <span className="text-red-500">*</span>
                </label>
                <Input
                  value={experience.department}
                  onChange={(e) =>
                    handleUpdateCompanyExperience(
                      index,
                      "department",
                      e.target.value
                    )
                  }
                  placeholder="例：製品開発グループ"
                  disabled={!isEditing}
                  className={!isEditing ? "opacity-50 cursor-not-allowed" : ""}
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  期間 <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      開始
                    </label>
                    <div className="flex gap-2">
                      <Select
                        value={experience.startYear}
                        onChange={(val) =>
                          handleUpdateCompanyExperience(
                            index,
                            "startYear",
                            String(val)
                          )
                        }
                        options={[
                          { value: "", label: "年を選択" },
                          ...years.map((year) => ({
                            value: year,
                            label: year,
                          })),
                        ]}
                        disabled={!isEditing}
                        className={
                          !isEditing
                            ? "opacity-50 cursor-not-allowed bg-gray-100"
                            : ""
                        }
                      />
                      <span className="text-sm text-gray-600 self-center">
                        年
                      </span>
                      <Select
                        value={experience.startMonth}
                        onChange={(val) =>
                          handleUpdateCompanyExperience(
                            index,
                            "startMonth",
                            String(val)
                          )
                        }
                        options={[
                          { value: "", label: "月を選択" },
                          ...months.map((month) => ({
                            value: month,
                            label: month,
                          })),
                        ]}
                        disabled={!isEditing}
                        className={
                          !isEditing
                            ? "opacity-50 cursor-not-allowed bg-gray-100"
                            : ""
                        }
                      />
                      <span className="text-sm text-gray-600 self-center">
                        月
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">
                      終了
                    </label>
                    <div className="flex gap-2">
                      <Select
                        value={experience.endYear}
                        onChange={(val) =>
                          handleUpdateCompanyExperience(
                            index,
                            "endYear",
                            String(val)
                          )
                        }
                        options={[
                          { value: "", label: "年を選択" },
                          ...years.map((year) => ({
                            value: year,
                            label: year,
                          })),
                        ]}
                        disabled={!isEditing || experience.isOngoing}
                        className="disabled:bg-gray-100"
                      />
                      <span className="text-sm text-gray-600 self-center">
                        年
                      </span>
                      <Select
                        value={experience.endMonth}
                        onChange={(val) =>
                          handleUpdateCompanyExperience(
                            index,
                            "endMonth",
                            String(val)
                          )
                        }
                        options={[
                          { value: "", label: "月を選択" },
                          ...months.map((month) => ({
                            value: month,
                            label: month,
                          })),
                        ]}
                        disabled={!isEditing || experience.isOngoing}
                        className="disabled:bg-gray-100"
                      />
                      <span className="text-sm text-gray-600 self-center">
                        月
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-2">
                  <CheckBox
                    id={`ongoing-${index}`}
                    checked={experience.isOngoing}
                    onChange={(e) =>
                      handleUpdateCompanyExperience(
                        index,
                        "isOngoing",
                        e.target.checked
                      )
                    }
                    label="現在進行中"
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Position */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  役職
                </label>
                <Input
                  value={experience.position}
                  onChange={(e) =>
                    handleUpdateCompanyExperience(
                      index,
                      "position",
                      e.target.value
                    )
                  }
                  placeholder="例：部長・課長・リーダーなど"
                  disabled={!isEditing}
                  className={!isEditing ? "opacity-50 cursor-not-allowed" : ""}
                />
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  説明
                </label>
                <TextArea
                  value={experience.description}
                  onChange={(e) =>
                    handleUpdateCompanyExperience(
                      index,
                      "description",
                      e.target.value
                    )
                  }
                  placeholder="あなたが関わったプロジェクトの内容や、組織における役割について詳しく記入してください。"
                  rows={6}
                  maxLength={5000}
                  showCharacterCount={true}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </Card>
        ))}

        {/* Add Company Experience Button */}
        <div className="text-center">
          <Button
            onClick={handleAddCompanyExperience}
            variant="outline"
            size="lg"
            className={`flex items-center gap-2 mx-auto ${
              !isEditing ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={!isEditing}
          >
            <Plus className="w-5 h-5" />+ 詳細項目を追加
          </Button>
        </div>
      </Card>

      {/* Job Selection Modal */}
      {isModalOpen && (
        <ExperienceCategoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onConfirm={handleNext}
          onBack={handleBackToJobs}
          selectedJobs={selectedJobs}
          onToggleJob={handleToggleJob}
          categoryGroups={CATEGORY_GROUPS}
          expandedGroups={expandedGroups}
          onToggleGroup={toggleGroup}
        />
      )}

      {/* Years Modal */}
      <ExperienceYearsModal
        isOpen={isYearsModalOpen}
        onClose={() => setIsYearsModalOpen(false)}
        onBack={handleBackToJobs}
        jobsWithYears={experiencedOccupations}
        onYearsChange={handleYearsChange}
        onConfirm={handleConfirmYears}
      />
    </div>
  );
};

export default WorkHistory;
