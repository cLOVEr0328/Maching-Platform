import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../api/store/store";
import {
  getToolLanguage,
  saveToolLanguage,
  addLanguage as addLanguageAction,
  addTool as addToolAction,
  updateLanguage as updateLanguageAction,
  updateTool as updateToolAction,
  deleteLanguage,
  deleteTool,
  resetChanges,
  clearError,
} from "../../../api/profile/toolLanguageSlice";
import Card from "../../atoms/Card";
import Button from "../../atoms/Button";
import Input from "../../atoms/Input";
import TextArea from "../../atoms/TextArea";
import { Plus, Trash2, Search } from "lucide-react";
import ToolSelectionModal from "../modal/tool-language/ToolSelectionModal";
import LanguageSelectionModal from "../modal/tool-language/LanguageSelectionModal";
import YearsInputModal from "../modal/tool-language/YearsInputModal";
import Toast from "../../atoms/Toast";
import type { SkillItem } from "../../../api/profile/toolLanguageSlice";

const LEVEL_OPTIONS = ["初級", "中級", "上級", "エキスパート"] as const;

const ToolLanguage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data: toolLanguageData, loading } = useSelector(
    (state: RootState) => state.toolLanguage
  );

  // Safeguard against undefined data
  const languages: SkillItem[] = toolLanguageData?.languages ?? [];
  const tools: SkillItem[] = toolLanguageData?.tools ?? [];

  const [languageSearch, setLanguageSearch] = useState("");
  const [toolSearch, setToolSearch] = useState("");
  const [newLanguage, setNewLanguage] = useState("");
  const [newTool, setNewTool] = useState("");

  // Selection modals state
  const [isToolSelectOpen, setIsToolSelectOpen] = useState(false);
  const [isLangSelectOpen, setIsLangSelectOpen] = useState(false);
  const [tempSelectedTools, setTempSelectedTools] = useState<string[]>([]);
  const [tempSelectedLanguages, setTempSelectedLanguages] = useState<string[]>(
    []
  );

  // Years modal state
  const [isYearsModalOpen, setIsYearsModalOpen] = useState(false);
  const [yearsType, setYearsType] = useState<"tool" | "lang">("tool");
  const [tempItemsWithYears, setTempItemsWithYears] = useState<
    { name: string; years: string }[]
  >([]);

  const [isEditing, setIsEditing] = useState(false);
  const setEditing = (next: boolean) => {
    setIsEditing(next);
    window.dispatchEvent(
      new CustomEvent("profile:editing", {
        detail: { section: "tools", isEditing: next },
      })
    );
  };
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Load data on component mount
  useEffect(() => {
    dispatch(getToolLanguage());
  }, [dispatch]);

  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const addLanguage = (name: string, years: string = "0") => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (languages.some((l) => l.name.toLowerCase() === trimmed.toLowerCase()))
      return;

    const newLanguageItem: SkillItem = {
      id: Date.now().toString() + Math.random(),
      name: trimmed,
      level: "中級",
      years,
    };

    dispatch(addLanguageAction(newLanguageItem));
    setNewLanguage("");
  };

  const addTool = (name: string, years: string = "0") => {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (tools.some((t) => t.name.toLowerCase() === trimmed.toLowerCase()))
      return;

    const newToolItem: SkillItem = {
      id: Date.now().toString() + Math.random(),
      name: trimmed,
      level: "中級",
      years,
    };

    dispatch(addToolAction(newToolItem));
    setNewTool("");
  };

  const updateLanguage = (
    id: string,
    updates: Partial<Omit<SkillItem, "id" | "name">>
  ) => {
    dispatch(updateLanguageAction({ id, updates }));
  };

  const updateTool = (
    id: string,
    updates: Partial<Omit<SkillItem, "id" | "name">>
  ) => {
    dispatch(updateToolAction({ id, updates }));
  };

  const removeLanguage = (id: string) => {
    dispatch(deleteLanguage(id));
  };

  const removeTool = (id: string) => {
    dispatch(deleteTool(id));
  };

  const openToolSelect = () => {
    setTempSelectedTools([]);
    setIsToolSelectOpen(true);
  };

  const openLangSelect = () => {
    setTempSelectedLanguages([]);
    setIsLangSelectOpen(true);
  };

  const handleToolToggle = (tool: string) => {
    setTempSelectedTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  };

  const handleLanguageToggle = (language: string) => {
    setTempSelectedLanguages((prev) =>
      prev.includes(language)
        ? prev.filter((l) => l !== language)
        : [...prev, language]
    );
  };

  const proceedToYears = (type: "tool" | "lang") => {
    setYearsType(type);
    const names = type === "tool" ? tempSelectedTools : tempSelectedLanguages;
    setTempItemsWithYears(names.map((n) => ({ name: n, years: "0" })));
    setIsToolSelectOpen(false);
    setIsLangSelectOpen(false);
    setIsYearsModalOpen(true);
  };

  const confirmYears = () => {
    if (yearsType === "tool") {
      tempItemsWithYears.forEach((item) => addTool(item.name, item.years));
    } else {
      tempItemsWithYears.forEach((item) => addLanguage(item.name, item.years));
    }
    setIsYearsModalOpen(false);
  };

  const handleSave = async () => {
    try {
      await dispatch(saveToolLanguage(toolLanguageData)).unwrap();
      setEditing(false);
      setToastMessage("ツールと言語を保存しました。");
      setToastVisible(true);
      window.dispatchEvent(
        new CustomEvent("profile:saved", { detail: { section: "tools" } })
      );
    } catch (error) {
      console.error("Failed to save tool language data:", error);
    }
  };

  const handleCancel = () => {
    dispatch(resetChanges());
    dispatch(getToolLanguage());
    setEditing(false);
  };

  const filteredLanguages = languages.filter((lang) =>
    lang.name.toLowerCase().includes(languageSearch.toLowerCase())
  );

  const filteredTools = tools.filter((tool) =>
    tool.name.toLowerCase().includes(toolSearch.toLowerCase())
  );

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
          ツール・プログラミング言語
        </h1>
        <div className="flex space-x-3">
          {isEditing ? (
            <>
              <Button
                onClick={handleCancel}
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
                disabled={loading}
              >
                {loading ? "保存中..." : "変更を保存"}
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

      {/* Top actions */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          ビジネス・クリエイティブツール
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={openToolSelect}
          disabled={!isEditing}
        >
          + ツール名を追加
        </Button>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          プログラミング言語・フレームワーク
        </h2>
        <Button
          variant="outline"
          size="sm"
          onClick={openLangSelect}
          disabled={!isEditing}
        >
          + 言語名を追加
        </Button>
      </Card>

      {/* Programming Languages */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          プログラミング言語
        </h2>
        {/* Search + Quick Add */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="プリセット言語を検索..."
              value={languageSearch}
              onChange={(e) => setLanguageSearch(e.target.value)}
              className="pl-10"
              disabled={!isEditing}
            />
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="カスタム言語を追加"
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              disabled={!isEditing}
            />
            <Button
              onClick={() => addLanguage(newLanguage)}
              size="sm"
              variant="outline"
              disabled={!isEditing}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Language table/list */}
        <div className="space-y-3">
          {filteredLanguages.length === 0 && (
            <p className="text-sm text-gray-500">
              まだ言語が追加されていません。
            </p>
          )}
          {filteredLanguages.map((lang) => (
            <div
              key={lang.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {lang.name}
                  </div>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        レベル
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {LEVEL_OPTIONS.map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() =>
                              updateLanguage(lang.id, { level: lvl })
                            }
                            disabled={!isEditing}
                            className={`px-3 py-1 rounded-full text-xs border ${
                              lang.level === lvl
                                ? "bg-green-600 text-white border-green-600"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        経験年数
                      </label>
                      <Input
                        type="number"
                        value={lang.years}
                        onChange={(e) =>
                          updateLanguage(lang.id, { years: e.target.value })
                        }
                        placeholder="0"
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        メモ (オプション)
                      </label>
                      <TextArea
                        rows={2}
                        value={lang.notes || ""}
                        onChange={(e) =>
                          updateLanguage(lang.id, { notes: e.target.value })
                        }
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => removeLanguage(lang.id)}
                  disabled={!isEditing}
                  className="ml-3 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Remove language"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tools / Frameworks */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          ツール・フレームワーク
        </h2>

        {/* Search + Quick Add */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="プリセットツールを検索..."
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              className="pl-10"
              disabled={!isEditing}
            />
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="カスタムツールを追加"
              value={newTool}
              onChange={(e) => setNewTool(e.target.value)}
              disabled={!isEditing}
            />
            <Button
              onClick={() => addTool(newTool)}
              size="sm"
              variant="outline"
              disabled={!isEditing}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Tools table/list */}
        <div className="space-y-3">
          {filteredTools.length === 0 && (
            <p className="text-sm text-gray-500">
              まだツールが追加されていません。
            </p>
          )}
          {filteredTools.map((tool) => (
            <div
              key={tool.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {tool.name}
                  </div>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        レベル
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {LEVEL_OPTIONS.map((lvl) => (
                          <button
                            key={lvl}
                            onClick={() => updateTool(tool.id, { level: lvl })}
                            disabled={!isEditing}
                            className={`px-3 py-1 rounded-full text-xs border ${
                              tool.level === lvl
                                ? "bg-green-600 text-white border-green-600"
                                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        経験年数
                      </label>
                      <Input
                        type="number"
                        value={tool.years}
                        onChange={(e) =>
                          updateTool(tool.id, { years: e.target.value })
                        }
                        placeholder="0"
                        disabled={!isEditing}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        メモ (オプション)
                      </label>
                      <TextArea
                        rows={2}
                        value={tool.notes || ""}
                        onChange={(e) =>
                          updateTool(tool.id, { notes: e.target.value })
                        }
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => removeTool(tool.id)}
                  disabled={!isEditing}
                  className="ml-3 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Remove tool"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tool Selection Modal */}
      <ToolSelectionModal
        isOpen={isToolSelectOpen}
        onClose={() => setIsToolSelectOpen(false)}
        onConfirm={() => proceedToYears("tool")}
        onBack={() => setIsToolSelectOpen(false)}
        selectedTools={tempSelectedTools}
        onToggleTool={handleToolToggle}
        title="ツール名を選択"
      />

      {/* Language Selection Modal */}
      <LanguageSelectionModal
        isOpen={isLangSelectOpen}
        onClose={() => setIsLangSelectOpen(false)}
        onConfirm={() => proceedToYears("lang")}
        onBack={() => setIsLangSelectOpen(false)}
        selectedLanguages={tempSelectedLanguages}
        onToggleLanguage={handleLanguageToggle}
        title="言語名を選択"
      />

      {/* Years Input Modal */}
      <YearsInputModal
        isOpen={isYearsModalOpen}
        onClose={() => setIsYearsModalOpen(false)}
        onConfirm={confirmYears}
        items={tempItemsWithYears}
        onUpdateYears={(index, years) => {
          setTempItemsWithYears((prev) =>
            prev.map((item, i) => (i === index ? { ...item, years } : item))
          );
        }}
        title="経験年数を入力"
      />
    </div>
  );
};

export default ToolLanguage;
