import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import Card from "../../atoms/Card";
import Button from "../../atoms/Button";
import Toast from "../../atoms/Toast";

import { AppDispatch, RootState } from "../../../api/store/store";
import {
  getResume,
  saveResume,
  uploadDocument,
  setResume,
  setSkillSheet,
  clearError,
} from "../../../api/profile/resumeSlice";

const DropZone: React.FC<{
  label: string;
  filePath: string;
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  selectedFile: File | null;
  onRemoveFile?: () => void;
}> = ({
  label,
  filePath,
  onFileSelected,
  disabled = false,
  selectedFile,
  onRemoveFile,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Add safety check for filePath
  const safeFilePath = filePath || "";

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  // Extract filename from path like "/public/upload/resume/filename.ext"
  const getFileName = (path: string) => {
    if (!path) return "";
    const parts = path.split("/");
    return parts[parts.length - 1] || "";
  };

  const fileName = getFileName(safeFilePath);

  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-gray-700 capitalize">
        {label}
      </div>
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center ${
          isDragging ? "border-green-500 bg-green-50" : "border-gray-300"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        style={disabled ? { opacity: 0.6, pointerEvents: "none" } : undefined}
      >
        <div className="flex justify-center mb-2">
          <Upload className="w-8 h-8 text-gray-500" />
        </div>
        <div className="text-sm">
          <button
            className="text-green-600 underline bg-transparent border-none p-0 cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              if (!disabled) inputRef.current?.click();
            }}
          >
            クリック
          </button>{" "}
          またはドラッグ&ドロップでファイルをアップロード
        </div>
        <div className="text-xs text-gray-500 mt-1">
          対応ファイル: PDF、Word、Excel、PowerPoint形式で最大100MB
        </div>

        {/* Show selected file preview */}
        {selectedFile && (
          <div className="mt-3 text-sm">
            <div className="text-green-600 mb-1">
              選択されたファイル: {selectedFile.name}
            </div>
            <div className="text-xs text-gray-500 mb-2">
              保存ボタンをクリックするとアップロードされます
            </div>
            {onRemoveFile && (
              <button
                onClick={onRemoveFile}
                className="text-red-600 underline text-xs bg-transparent border-none p-0 cursor-pointer"
              >
                ファイルを削除
              </button>
            )}
          </div>
        )}

        {/* Show existing uploaded file */}
        {safeFilePath && !selectedFile && (
          <div className="mt-3 text-sm">
            <div className="text-gray-600 mb-1">
              アップロード済み: {fileName || "ファイル"}
            </div>
            <a
              className="text-blue-600 underline"
              href={safeFilePath}
              target="_blank"
              rel="noreferrer"
            >
              ファイルを表示
            </a>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && !disabled) onFileSelected(f);
        }}
      />
    </div>
  );
};

const Resume: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data, loading, error } = useSelector((s: RootState) => s.resume);
  const [isEditing, setIsEditing] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingSkillSheet, setUploadingSkillSheet] = useState(false);

  // Store selected files temporarily
  const [selectedResumeFile, setSelectedResumeFile] = useState<File | null>(
    null
  );
  const [selectedSkillSheetFile, setSelectedSkillSheetFile] =
    useState<File | null>(null);

  useEffect(() => {
    dispatch(getResume());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      setToastMessage(error);
      setToastType("error");
      setToastVisible(true);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleFileUpload = async (
    file: File,
    fileType: "resume" | "skillSheet",
    setUploading: (loading: boolean) => void
  ) => {
    try {
      setUploading(true);
      const result = await dispatch(
        uploadDocument({ file, fileType })
      ).unwrap();

      // Set the full file path in the store (like avatar)
      if (fileType === "resume") {
        dispatch(setResume(result.url));
      } else {
        dispatch(setSkillSheet(result.url));
      }

      setToastMessage(
        `${
          fileType === "resume" ? "履歴書" : "スキルシート"
        }のアップロードが完了しました`
      );
      setToastType("success");
      setToastVisible(true);
    } catch (error) {
      setToastMessage(`アップロードに失敗しました: ${error}`);
      setToastType("error");
      setToastVisible(true);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Upload files first if they were selected
      if (selectedResumeFile) {
        await handleFileUpload(
          selectedResumeFile,
          "resume",
          setUploadingResume
        );
        setSelectedResumeFile(null);
      }

      if (selectedSkillSheetFile) {
        await handleFileUpload(
          selectedSkillSheetFile,
          "skillSheet",
          setUploadingSkillSheet
        );
        setSelectedSkillSheetFile(null);
      }

      // Save the resume data to database
      await dispatch(saveResume(data)).unwrap();
      setToastMessage("保存が完了しました");
      setToastType("success");
      setToastVisible(true);
      setIsEditing(false);
    } catch (error) {
      setToastMessage(`保存に失敗しました: ${error}`);
      setToastType("error");
      setToastVisible(true);
    }
  };

  const handleResumeFileSelect = (file: File) => {
    setSelectedResumeFile(file);
  };

  const handleSkillSheetFileSelect = (file: File) => {
    setSelectedSkillSheetFile(file);
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Clear selected files when canceling
    setSelectedResumeFile(null);
    setSelectedSkillSheetFile(null);
  };

  const removeSelectedResumeFile = () => {
    setSelectedResumeFile(null);
  };

  const removeSelectedSkillSheetFile = () => {
    setSelectedSkillSheetFile(null);
  };

  // Add null check for data to prevent crashes
  if (!data) {
    return (
      <Card>
        <div className="flex justify-center items-center p-8">
          <div className="text-gray-500">
            {loading ? "データを読み込み中..." : "データが見つかりません"}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">履歴書・スキルシート</h3>
        {!isEditing ? (
          <Button
            onClick={() => setIsEditing(true)}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700"
          >
            編集
          </Button>
        ) : (
          <div className="space-x-2">
            <Button onClick={handleCancel} disabled={loading} variant="outline">
              キャンセル
            </Button>
            <Button
              onClick={handleSave}
              disabled={loading || uploadingResume || uploadingSkillSheet}
              className="bg-green-600 hover:bg-green-700"
            >
              {selectedResumeFile || selectedSkillSheetFile
                ? "アップロード & 保存"
                : "保存"}
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <DropZone
          label="履歴書"
          filePath={data.resume || ""}
          onFileSelected={handleResumeFileSelect}
          disabled={!isEditing || uploadingResume}
          selectedFile={selectedResumeFile}
          onRemoveFile={removeSelectedResumeFile}
        />

        <DropZone
          label="スキルシート"
          filePath={data.skillSheet || ""}
          onFileSelected={handleSkillSheetFileSelect}
          disabled={!isEditing || uploadingSkillSheet}
          selectedFile={selectedSkillSheetFile}
          onRemoveFile={removeSelectedSkillSheetFile}
        />
      </div>

      <Toast
        isVisible={toastVisible}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastVisible(false)}
      />
    </Card>
  );
};

export default Resume;
