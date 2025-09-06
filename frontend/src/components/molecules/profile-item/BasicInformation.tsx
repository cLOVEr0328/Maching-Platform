import { useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Camera,
  MapPin,
  Phone,
  Globe,
  Briefcase,
  FileText,
  X,
} from "lucide-react";

// components
import Card from "../../atoms/Card";
import Input from "../../atoms/Input";
import TextArea from "../../atoms/TextArea";
import Button from "../../atoms/Button";
import BusinessAreaModal from "../modal/BusinessAreaModal";
import Select from "../../atoms/Select";
import CheckBox from "../../atoms/CheckBox";

// api
import {
  updateField,
  resetChanges,
  editBasicInfo,
  getBasicInfo,
  selectBasicInfoModel,
  selectBasicInfoStatus,
  selectBasicInfoError,
} from "../../../api/profile/basicSlice";
import { AppDispatch } from "../../../api/store/store";

import { BasicInfoType } from "../../../types/profile/basicInfo";
import { useEffect } from "react";
import Toast from "../../atoms/Toast";
import {
  GENDER_OPTIONS,
  LANGUAGE_OPTIONS,
} from "../../../constants/profileOptions";

const BasicInformation: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const BasicInfoModel = useSelector(selectBasicInfoModel);
  const saveStatus = useSelector(selectBasicInfoStatus);
  const saveError = useSelector(selectBasicInfoError);

  const [isEditing, setIsEditing] = useState(false);
  const setEditing = useCallback((next: boolean) => {
    setIsEditing(next);
    window.dispatchEvent(
      new CustomEvent("profile:editing", {
        detail: { section: "basic", isEditing: next },
      })
    );
  }, []);
  const [showBusinessModal, setShowBusinessModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const languageOptions = LANGUAGE_OPTIONS;
  const genderOptions = GENDER_OPTIONS;

  const validateForm = useCallback(() => {
    const errors: Record<string, string> = {};

    if (!BasicInfoModel.firstName.trim()) {
      errors.firstName = "姓は必須です";
    }
    if (!BasicInfoModel.lastName.trim()) {
      errors.lastName = "名は必須です";
    }

    if (!BasicInfoModel.postalCode.trim()) {
      errors.postalCode = "郵便番号は必須です";
    }
    if (!BasicInfoModel.address.trim()) {
      errors.address = "住所は必須です";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [BasicInfoModel]);

  const handleFieldChange = useCallback(
    (field: keyof BasicInfoType, value: BasicInfoType[keyof BasicInfoType]) => {
      dispatch(updateField({ field, value }));

      if (validationErrors[field]) {
        setValidationErrors((prev) => ({ ...prev, [field]: "" }));
      }
    },
    [dispatch, validationErrors]
  );

  const handleAvatarChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        const formData = new FormData();
        formData.append("avatar", file);

        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/api/upload/avatar`,
          {
            method: "POST",
            body: formData,
          }
        );

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || "Failed to upload avatar");
        }

        const data = (await response.json()) as { url: string };
        handleFieldChange(
          "avatar",
          data.url as unknown as BasicInfoType[keyof BasicInfoType]
        );
      } catch (err) {
        console.error("Avatar upload failed:", err);
      }
    },
    [handleFieldChange]
  );

  const handleLanguageToggle = useCallback(
    (language: string) => {
      const current = BasicInfoModel.language ?? [];
      const updatedLanguages = current.includes(language)
        ? current.filter((l) => l !== language)
        : [...current, language];
      handleFieldChange("language", updatedLanguages);
    },
    [BasicInfoModel.language, handleFieldChange]
  );

  const handleBusinessAreaToggle = useCallback(
    (area: string) => {
      const current = BasicInfoModel.businessArea ?? [];
      const updated = current.includes(area)
        ? current.filter((a) => a !== area)
        : [...current, area];
      handleFieldChange("businessArea", updated);
    },
    [BasicInfoModel.businessArea, handleFieldChange]
  );

  const handleRemoveBusinessArea = useCallback(
    (area: string) => {
      const current = BasicInfoModel.businessArea ?? [];
      const updated = current.filter((a) => a !== area);
      handleFieldChange("businessArea", updated);
    },
    [BasicInfoModel.businessArea, handleFieldChange]
  );

  const handleSave = useCallback(async () => {
    if (!validateForm()) {
      return;
    }
    try {
      const payload = BasicInfoModel;
      console.log(payload);
      await dispatch(editBasicInfo(payload)).unwrap();
      console.log("save success");

      setToastMessage(
        hasProfileData()
          ? "Basic information saved successfully."
          : "Profile created successfully!"
      );
      setToastVisible(true);
      window.dispatchEvent(
        new CustomEvent("profile:saved", { detail: { section: "basic" } })
      );

      setEditing(false);
      setValidationErrors({});
    } catch (error) {
      console.error("Failed to save basic info:", error);
    }
  }, [dispatch, BasicInfoModel, validateForm]);

  const handleCancel = useCallback(() => {
    dispatch(resetChanges());
    setEditing(false);
    setValidationErrors({});
  }, [dispatch, setEditing]);

  const handleEditClick = useCallback(() => {
    setEditing(true);
  }, [setEditing]);

  const handleBusinessModalClose = useCallback(() => {
    setShowBusinessModal(false);
  }, []);

  // Removed custom business area support
  // Fetch latest basic info on mount
  useEffect(() => {
    dispatch(getBasicInfo());
  }, [dispatch]);

  // Ensure default gender is '男性' when empty
  useEffect(() => {
    if (!BasicInfoModel.gender || BasicInfoModel.gender.trim() === "") {
      dispatch(updateField({ field: "gender", value: "男性" }));
    }
  }, [BasicInfoModel.gender, dispatch]);

  // Check if profile has any meaningful data
  const hasProfileData = useCallback(() => {
    return !!(
      BasicInfoModel.firstName?.trim() ||
      BasicInfoModel.lastName?.trim() ||
      BasicInfoModel.displayName?.trim() ||
      BasicInfoModel.avatar ||
      BasicInfoModel.postalCode?.trim() ||
      BasicInfoModel.address?.trim() ||
      BasicInfoModel.phone?.trim() ||
      BasicInfoModel.occupation?.trim() ||
      BasicInfoModel.businessArea?.length ||
      BasicInfoModel.appealWord?.trim() ||
      BasicInfoModel.selfIntroduction?.trim()
    );
  }, [BasicInfoModel]);

  // Get avatar source with proper fallback
  const getAvatarSrc = useCallback(() => {
    const avatarValue = BasicInfoModel.avatar;
    if (avatarValue && avatarValue.trim() !== "") {
      // If avatar is default_avatar.png, use local frontend image
      if (avatarValue === "default_avatar.png") {
        return "/img/avatar/default-avatar.png";
      }

      // If avatar exists and is not empty, use it
      return `${import.meta.env.VITE_API_BASE_URL}${avatarValue}`;
    }
    // Always fall back to default avatar - use relative path for public assets
    return "/img/avatar/default-avatar.png";
  }, [BasicInfoModel.avatar]);

  return (
    <div className="space-y-6">
      <Toast
        type="success"
        message={toastMessage}
        isVisible={toastVisible}
        onClose={() => setToastVisible(false)}
        duration={3000}
      />
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">
          {hasProfileData() ? "基本情報" : "プロフィール作成"}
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
                  : "プロフィール作成"}
              </Button>
            </>
          ) : (
            <Button onClick={handleEditClick} variant="primary" size="sm">
              {hasProfileData() ? "編集" : "作成"}
            </Button>
          )}
        </div>
      </div>

      {saveError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 text-sm">{saveError}</p>
        </div>
      )}

      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={getAvatarSrc()}
              className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
              alt="Profile avatar"
              onError={(e) => {
                // Fallback to default avatar if the image fails to load
                const target = e.target as HTMLImageElement;
                target.src = "/img/avatar/default-avatar.png";
              }}
            />
            {isEditing && (
              <label className="absolute inset-0 bg-black bg-opacity-70 rounded-full flex items-center justify-center cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <Camera className="w-6 h-6 cursor-pointer text-white" />
              </label>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-600">
              {hasProfileData()
                ? "プロフィール画像をアップロードしてアカウントをパーソナライズ"
                : "プロフィール情報の作成から始めましょう"}
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">基本情報</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="姓"
            value={BasicInfoModel.firstName}
            onChange={(e) => handleFieldChange("firstName", e.target.value)}
            disabled={!isEditing}
            placeholder="姓を入力"
            error={validationErrors.firstName}
            required
          />
          <Input
            label="名"
            value={BasicInfoModel.lastName}
            onChange={(e) => handleFieldChange("lastName", e.target.value)}
            disabled={!isEditing}
            placeholder="名を入力"
            error={validationErrors.lastName}
            required
          />
          <Input
            label="表示名"
            value={BasicInfoModel.displayName}
            onChange={(e) => handleFieldChange("displayName", e.target.value)}
            placeholder="表示名を入力"
            disabled={!isEditing}
            error={validationErrors.displayName}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              性別
            </label>
            <Select
              value={BasicInfoModel.gender || "男性"}
              onChange={(val) => handleFieldChange("gender", String(val))}
              options={genderOptions.map((option) => ({
                value: option,
                label: option,
              }))}
              disabled={!isEditing}
              className={validationErrors.gender ? "border-red-500" : ""}
            />
            {validationErrors.gender && (
              <p className="text-red-500 text-sm mt-1">
                {validationErrors.gender}
              </p>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          連絡先情報
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="郵便番号"
            value={BasicInfoModel.postalCode}
            onChange={(e) => handleFieldChange("postalCode", e.target.value)}
            disabled={!isEditing}
            placeholder="郵便番号を入力"
            error={validationErrors.postalCode}
            required
          />
          <Input
            label="電話番号"
            value={BasicInfoModel.phone}
            onChange={(e) => handleFieldChange("phone", e.target.value)}
            disabled={!isEditing}
            placeholder="電話番号を入力"
            icon={<Phone className="w-4 h-4" />}
            error={validationErrors.phone}
          />
          <div className="md:col-span-2">
            <Input
              label="住所"
              value={BasicInfoModel.address}
              onChange={(e) => handleFieldChange("address", e.target.value)}
              disabled={!isEditing}
              placeholder="住所を入力"
              error={validationErrors.address}
            />
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5" />
          言語
        </h2>
        <div className="space-y-3">
          {languageOptions.map((language) => (
            <CheckBox
              key={language}
              id={`language-${language}`}
              checked={(BasicInfoModel.language ?? []).includes(language)}
              onChange={() => handleLanguageToggle(language)}
              disabled={!isEditing}
              label={language}
            />
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          職業・事業分野
        </h2>
        <div className="space-y-4">
          <Input
            label="職業"
            value={BasicInfoModel.occupation}
            onChange={(e) => handleFieldChange("occupation", e.target.value)}
            disabled={!isEditing}
            placeholder="職業を入力"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              事業分野・スキル
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {(BasicInfoModel.businessArea ?? []).map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                >
                  {area}
                  {isEditing && (
                    <button
                      onClick={() => handleRemoveBusinessArea(area)}
                      className="ml-2 text-blue-600 hover:text-blue-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
              {!isEditing &&
                (BasicInfoModel.businessArea ?? []).length === 0 && (
                  <span className="text-gray-500">事業分野なし</span>
                )}
            </div>
            {isEditing && (
              <Button
                onClick={() => setShowBusinessModal(true)}
                variant="outline"
                size="sm"
              >
                事業分野を追加
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          自己紹介
        </h2>
        <div className="space-y-4">
          <TextArea
            label="アピールポイント"
            value={BasicInfoModel.appealWord}
            onChange={(e) => handleFieldChange("appealWord", e.target.value)}
            disabled={!isEditing}
            maxLength={50}
            rows={2}
            showCharacterCount={true}
            placeholder="自分について簡単なアピールを書いてください..."
          />

          <TextArea
            label="自己紹介"
            value={BasicInfoModel.selfIntroduction}
            onChange={(e) =>
              handleFieldChange("selfIntroduction", e.target.value)
            }
            disabled={!isEditing}
            maxLength={1000}
            rows={6}
            showCharacterCount={true}
            placeholder="あなたについて、経験、そして何を求めているか教えてください..."
          />
          <p className="text-xs text-gray-400">
            *JBC以外での連絡や取引が可能なサイトやソーシャルメディアアカウントの連絡先情報の投稿はご遠慮ください。
          </p>
        </div>
      </Card>

      <BusinessAreaModal
        isOpen={showBusinessModal}
        onClose={handleBusinessModalClose}
        selected={BasicInfoModel.businessArea ?? []}
        onToggle={handleBusinessAreaToggle}
      />
    </div>
  );
};

export default BasicInformation;
