import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch } from "../../../api/store/store";
import { selectToken } from "../../../api/auth/authSlice";
import Layout from "../../../components/layout/Layout";
import Card from "../../../components/atoms/Card";
import Button from "../../../components/atoms/Button";
import Input from "../../../components/atoms/Input";
import TextArea from "../../../components/atoms/TextArea";
import Select from "../../../components/atoms/Select";
import Toast from "../../../components/atoms/Toast";
import SpeedDial from "../../../components/atoms/SpeedDial";
import { ArrowLeft, Plus, X, Upload } from "lucide-react";
import {
  createService,
  uploadServiceImages,
  clearError,
  selectServicesLoading,
  CreateServiceData,
  getUserServices,
  selectServices,
  updateService,
} from "../../../api/services/serviceSlice";
import type { Service } from "../../../models/service";
import { getCategories, getSubCategories } from "../../../constants/categories";

interface ServiceFormData {
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: string;
  deliveryTime: string;
  revisions: string;
  proposals: string;
  images: string[]; // Store full URL paths after upload
  status: string;
  isPublished: boolean;
}

const CreateService: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  // Redux selectors
  const loading = useSelector(selectServicesLoading);
  const services = useSelector(selectServices);
  const authToken = useSelector(selectToken);
  const [userServicesLocal, setUserServicesLocal] = useState<Service[]>([]);
  const [searchParams] = useSearchParams();

  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(
    null
  );

  const [formData, setFormData] = useState<ServiceFormData>({
    title: "",
    subTitle: "",
    category: "",
    subCategory: "",
    description: "",
    price: "",
    deliveryTime: "",
    revisions: "",
    proposals: "",
    images: [],
    status: "", // Default to draft
    isPublished: true, // Default to unpublished
  });

  const [errors, setErrors] = useState<Partial<ServiceFormData>>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  const handleInputChange = (
    field: keyof ServiceFormData,
    value: string | File[] | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files) return;

    const newImages = Array.from(files);
    const totalImages = formData.images.length + newImages.length;

    if (totalImages > 10) {
      setToastMessage("画像は最大10枚までです");
      setToastType("error");
      setShowToast(true);
      return;
    }

    try {
      // Upload images to backend first
      const result = await dispatch(uploadServiceImages(newImages)).unwrap();

      // Add uploaded URLs to form data
      const uploadedUrls = result.map((file: { url: string }) => file.url);
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));

      setToastMessage("画像をアップロードしました");
      setToastType("success");
      setShowToast(true);
    } catch {
      setToastMessage("画像のアップロードに失敗しました");
      setToastType("error");
      setShowToast(true);
    }
  };

  // Fetch user's services to show in sidebar (store in local state to avoid being overwritten by other pages)
  useEffect(() => {
    if (authToken) {
      dispatch(getUserServices())
        .unwrap()
        .then((list) => setUserServicesLocal(list as Service[]))
        .catch(() => setUserServicesLocal([]));
    }
  }, [dispatch, authToken]);

  // Refresh list when window regains focus
  useEffect(() => {
    const onFocus = () => {
      if (authToken) {
        dispatch(getUserServices())
          .unwrap()
          .then((list) => setUserServicesLocal(list as Service[]))
          .catch(() => setUserServicesLocal([]));
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [dispatch, authToken]);

  const getEmptyFormData = (): ServiceFormData => ({
    title: "",
    subTitle: "",
    category: "",
    subCategory: "",
    description: "",
    price: "",
    deliveryTime: "",
    revisions: "",
    proposals: "",
    images: [],
    status: "draft",
    isPublished: false,
  });

  const loadServiceForEdit = (service: Service) => {
    setSelectedServiceId(service._id);
    setFormData({
      title: service.title || "",
      subTitle: service.subTitle || "",
      category: service.category || "",
      subCategory: service.subCategory || "",
      description: service.description || "",
      price: String(service.price ?? ""),
      deliveryTime: String(service.deliveryTime ?? ""),
      revisions: String(service.revisions ?? ""),
      proposals: String(service.proposals ?? ""),
      images: service.images || [],
      status: service.status || "draft",
      isPublished: Boolean(service.isPublished),
    });
    setErrors({});
    setToastMessage("編集モードになりました");
    setToastType("success");
    setShowToast(true);
  };

  const resetToCreateMode = () => {
    setSelectedServiceId(null);
    setFormData(getEmptyFormData());
    setErrors({});
    setToastMessage("新規作成モード");
    setToastType("success");
    setShowToast(true);
  };

  // Prefill when navigated with ?serviceId=...
  useEffect(() => {
    const qsId = searchParams.get("serviceId");
    if (!qsId) return;
    const list = userServicesLocal.length ? userServicesLocal : services;
    const found = list.find((s) => s._id === qsId);
    if (found) {
      loadServiceForEdit(found);
    }
  }, [searchParams, userServicesLocal, services]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files) {
      handleImageUpload(files);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<ServiceFormData> = {};

    if (!formData.title.trim()) newErrors.title = "タイトルは必須です";
    if (!formData.subTitle.trim())
      newErrors.subTitle = "サブタイトルは必須です";
    if (!formData.category) newErrors.category = "カテゴリーは必須です";
    if (!formData.subCategory)
      newErrors.subCategory = "サブカテゴリーは必須です";
    if (!formData.description.trim()) newErrors.description = "説明は必須です";
    if (!formData.price.trim()) {
      newErrors.price = "価格は必須です";
    } else {
      const priceNum = Number(formData.price);
      if (Number.isNaN(priceNum)) {
        newErrors.price = "価格は数値で入力してください";
      } else if (priceNum < 500) {
        newErrors.price = "最小価格は¥500です";
      } else if (priceNum > 1000000) {
        newErrors.price = "最大価格は¥1,000,000です";
      }
    }
    if (!formData.deliveryTime.trim())
      newErrors.deliveryTime = "納期は必須です";
    if (!formData.revisions.trim()) newErrors.revisions = "修正回数は必須です";
    if (!formData.proposals.trim())
      newErrors.proposals = "提案可能数は必須です";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveDraft = async () => {
    try {
      if (!formData.title.trim() || !formData.category) {
        setToastMessage("下書きにはタイトルとカテゴリーが必要です");
        setToastType("error");
        setShowToast(true);
        return;
      }
      const payload = {
        ...formData,
        status: "draft",
        isPublished: false,
      } as unknown as CreateServiceData;
      await dispatch(createService(payload)).unwrap();
      setToastMessage("下書きを保存しました");
      setToastType("success");
      setShowToast(true);
      setTimeout(() => {
        navigate("/services/inactive");
      }, 800);
    } catch {
      setToastMessage("下書き保存に失敗しました");
      setToastType("error");
      setShowToast(true);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (selectedServiceId) {
        await dispatch(
          updateService({
            serviceId: selectedServiceId,
            serviceData: formData as unknown as Partial<CreateServiceData>,
          })
        ).unwrap();
        setToastMessage("サービスを更新しました");
        setToastType("success");
        setShowToast(true);
      } else {
        await dispatch(
          createService(formData as unknown as CreateServiceData)
        ).unwrap();
        setToastMessage("サービスを作成しました");
        setToastType("success");
        setShowToast(true);
      }

      setTimeout(() => {
        navigate("/view-services");
      }, 1500);
    } catch {
      setToastMessage("保存に失敗しました");
      setToastType("error");
      setShowToast(true);
    }
  };

  // Clear errors when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const getSubCategoryOptions = () => {
    if (!formData.category) return [];
    return getSubCategories(formData.category);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            戻る
          </Button>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">サービス</h1>
            <div className="flex items-center gap-3">
              {selectedServiceId && (
                <Button variant="outline" size="sm" onClick={resetToCreateMode}>
                  新規作成に切り替え
                </Button>
              )}
            </div>
          </div>
          <p className="text-gray-600 mt-2">
            世界中のクライアントにあなたのスキルと専門知識を提供しましょう
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar: User's Services (moved to left) */}
          <div className="lg:col-span-1 order-1 lg:order-none">
            <Card className="p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                あなたのサービス
              </h2>
              <div className="space-y-3 max-h-[600px] overflow-auto pr-1">
                {userServicesLocal?.length || services?.length ? (
                  (userServicesLocal.length ? userServicesLocal : services).map(
                    (s) => (
                      <button
                        key={s._id}
                        type="button"
                        onClick={() => loadServiceForEdit(s)}
                        className={`w-full text-left border rounded-md p-3 hover:bg-gray-50 transition ${
                          selectedServiceId === s._id
                            ? "border-green-500 bg-green-50"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900 truncate">
                            {s.title}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              s.status === "active"
                                ? "bg-green-100 text-green-700"
                                : s.status === "draft"
                                ? "bg-gray-100 text-gray-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {s.status}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {s.subTitle}
                        </div>
                      </button>
                    )
                  )
                ) : (
                  <p className="text-sm text-gray-500">
                    {authToken
                      ? "作成したサービスはありません"
                      : "サービスを表示するにはログインしてください"}
                  </p>
                )}
              </div>
            </Card>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="lg:col-span-2"
          >
            <div className="space-y-8">
              {/* Basic Information */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  {selectedServiceId ? "基本情報（編集）" : "基本情報"}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      カテゴリー <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.category}
                      onChange={(value) => {
                        handleInputChange("category", value);
                        handleInputChange("subCategory", "");
                      }}
                      options={getCategories()}
                      placeholder="カテゴリーを選択"
                    />
                    {errors.category && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.category}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      サブカテゴリー <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.subCategory}
                      onChange={(value) =>
                        handleInputChange("subCategory", value)
                      }
                      options={getSubCategoryOptions()}
                      placeholder="サブカテゴリーを選択"
                      disabled={!formData.category}
                    />
                    {errors.subCategory && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.subCategory}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    サービスタイトル <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="サービスタイトルを入力"
                    maxLength={50}
                    error={errors.title}
                  />
                  <p className="text-xs text-gray-500 mt-1">最大50文字</p>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    サブタイトル/キャッチフレーズ{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.subTitle}
                    onChange={(e) =>
                      handleInputChange("subTitle", e.target.value)
                    }
                    placeholder="サービスの簡単な説明"
                    maxLength={100}
                    error={errors.subTitle}
                  />
                  <p className="text-xs text-gray-500 mt-1">最大100文字</p>
                </div>
              </Card>

              {/* Service Details */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  サービス詳細
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    説明 <span className="text-red-500">*</span>
                  </label>
                  <TextArea
                    value={formData.description}
                    onChange={(e) =>
                      handleInputChange("description", e.target.value)
                    }
                    placeholder="サービスの詳細を説明してください..."
                    rows={6}
                    maxLength={1000}
                    showCharacterCount={true}
                    error={errors.description}
                  />
                </div>
              </Card>

              {/* Pricing & Delivery */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  価格と納期
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      価格 (¥) <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      value={formData.price}
                      onChange={(e) =>
                        handleInputChange("price", e.target.value)
                      }
                      placeholder="価格を円で入力"
                      min="500"
                      max="1000000"
                      error={errors.price}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      最小 ¥500, 最大 ¥1,000,000
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      納期 (日数) <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      value={formData.deliveryTime}
                      onChange={(e) =>
                        handleInputChange("deliveryTime", e.target.value)
                      }
                      placeholder="日数を入力"
                      min="1"
                      max="99"
                      error={errors.deliveryTime}
                    />
                    <p className="text-xs text-gray-500 mt-1">最大99日</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      修正回数 <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      value={formData.revisions}
                      onChange={(e) =>
                        handleInputChange("revisions", e.target.value)
                      }
                      placeholder="修正回数を入力"
                      min="0"
                      max="10"
                      error={errors.revisions}
                    />
                    <p className="text-xs text-gray-500 mt-1">最大10回</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      提案可能数 <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="number"
                      value={formData.proposals}
                      onChange={(e) =>
                        handleInputChange("proposals", e.target.value)
                      }
                      placeholder="提案可能数を入力"
                      min="1"
                      max="20"
                      error={errors.proposals}
                    />
                    <p className="text-xs text-gray-500 mt-1">最大20件</p>
                  </div>
                </div>
              </Card>

              {/* Images */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  サービス画像
                </h2>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    画像をアップロード{" "}
                    <span className="text-gray-500">(最大10枚)</span>
                  </label>
                  <div
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      ここに画像をドラッグ&ドロップするか、クリックしてブラウズ
                    </p>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="hidden"
                      id="image-upload"
                    />
                    <label
                      htmlFor="image-upload"
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      画像を追加
                    </label>
                  </div>
                </div>

                {/* Image Preview Grid */}
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {formData.images.map((imageUrl, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={`${
                            import.meta.env.VITE_API_BASE_URL ||
                            "http://192.168.137.84:4000"
                          }${imageUrl}`}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Service Status & Publishing */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  サービスステータスと公開設定
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      サービスステータス <span className="text-red-500">*</span>
                    </label>
                    <Select
                      value={formData.status}
                      onChange={(value) =>
                        handleInputChange(
                          "status",
                          value as "active" | "inactive" | "draft"
                        )
                      }
                      options={[
                        { value: "draft", label: "下書き" },
                        { value: "active", label: "アクティブ" },
                        { value: "inactive", label: "非アクティブ" },
                      ]}
                      placeholder="ステータスを選択"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      下書き: クライアントには表示されません | アクティブ:
                      表示され注文を受け付けています | 非アクティブ:
                      一時的に利用できません
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      公開ステータス
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="isPublished"
                        checked={formData.isPublished}
                        onChange={(e) =>
                          handleInputChange("isPublished", e.target.checked)
                        }
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <label
                        htmlFor="isPublished"
                        className="text-sm text-gray-700"
                      >
                        このサービスをすぐに公開する
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      チェックすると、潜在的なクライアントにサービスが表示されます
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="text-sm font-medium text-blue-800 mb-2">
                    公開ガイドライン:
                  </h3>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>
                      • <strong>下書き:</strong> 公開せずに作業を保存
                    </li>
                    <li>
                      • <strong>アクティブ:</strong>{" "}
                      サービスが稼働中で注文を受け付けています
                    </li>
                    <li>
                      • <strong>非アクティブ:</strong> サービスを一時的に停止
                    </li>
                    <li>
                      • <strong>公開済み:</strong> クライアントにサービスを表示
                    </li>
                  </ul>
                </div>
              </Card>

              {/* Submit Button */}
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleSaveDraft}
                  disabled={loading}
                >
                  下書き保存
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="px-8"
                  disabled={loading}
                >
                  {loading
                    ? selectedServiceId
                      ? "更新中..."
                      : "作成中..."
                    : selectedServiceId
                    ? "サービスを更新"
                    : "サービスを作成"}
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* Toast Notification */}
        {showToast && (
          <Toast
            message={toastMessage}
            type={toastType}
            isVisible={showToast}
            onClose={() => setShowToast(false)}
          />
        )}

        {/* Speed Dial Navigation */}
        <SpeedDial />
      </div>
    </Layout>
  );
};

export default CreateService;
