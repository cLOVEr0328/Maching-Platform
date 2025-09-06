import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Card from "../../../components/atoms/Card";
import Button from "../../../components/atoms/Button";
import Input from "../../../components/atoms/Input";
import TextArea from "../../../components/atoms/TextArea";
import Layout from "../../../components/layout/Layout";
import Toast from "../../../components/atoms/Toast";
import DateInput from "../../../components/atoms/DateInput";
import FormProgress from "../../../components/atoms/FormProgress";
import Badge from "../../../components/atoms/Badge";
import { AppDispatch, RootState } from "../../../api/store/store";
import { createBuyRequest } from "../../../api/services/buyRequestApi";
import {
  getServiceById,
  selectCurrentService,
  selectServicesLoading,
} from "../../../api/services/serviceSlice";
import {
  INDUSTRIES,
  REQUEST_TYPES,
  USE_WEBSITES,
  REQUIRED_PAGES,
  COLORS,
  REQUIRED_SELLER,
  PROVIDED_BUYER,
  FILE_FORMATS,
  FILE_UPLOAD_CONSTRAINTS,
  FORM_LIMITS,
  STEP_TITLES,
} from "../../../constants/buyServiceOptions";
import type {
  StepProps,
  Industry,
  RequestType,
  UseWebsite,
  RequiredPage,
  Color,
  RequiredSeller,
  ProvidedBuyer,
  FileFormat,
} from "../../../types/buyService";

const Step = ({ index, active, title, isLast = false }: StepProps) => (
  <div className="relative flex items-center">
    <div
      className={`relative flex flex-col items-center justify-center px-6 py-4 transition-all duration-300 ${
        active
          ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-500 shadow-lg"
          : "bg-white text-gray-700 border-gray-300 shadow-sm"
      }`}
      style={{
        clipPath: isLast
          ? "polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%)"
          : "polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%, 20px 50%)",
      }}
    >
      <div className="text-xs font-bold mb-1">STEP{index}</div>
      <div className="text-sm font-medium text-center leading-tight">
        {title}
      </div>
    </div>
    {!isLast && (
      <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 z-10">
        <div
          className={`w-0 h-0 border-l-[12px] border-t-[12px] border-b-[12px] border-l-transparent border-t-transparent border-b-transparent ${
            active ? "border-l-blue-500" : "border-l-gray-300"
          }`}
        />
      </div>
    )}
  </div>
);

const BuyService = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const token = useSelector(
    (s: RootState) => (s as RootState).auth?.token ?? null
  );

  const service = useSelector((s: RootState) =>
    selectCurrentService(s as RootState)
  );
  const loading = useSelector((s: RootState) =>
    selectServicesLoading(s as RootState)
  );

  // Step 1 -> 2 -> 3
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showToast, setShowToast] = useState(false);

  console.log(service);

  // Form model with proper types
  const [requestTitle, setRequestTitle] = useState("");
  const [requestIndustry, setRequestIndustry] = useState<Industry | "">("");
  const [requestType, setRequestType] = useState<RequestType[]>([]);
  const [useWebsites, setUseWebsites] = useState<UseWebsite[]>([]);
  const [requiredPages, setRequiredPages] = useState<RequiredPage[]>([]);
  const [numPage, setNumPage] = useState<number | "">("");
  const [targetAge, setTargetAge] = useState("");
  const [targetGender, setTargetGender] = useState("");
  const [color, setColor] = useState<Color | "">("");
  const [requiredSeller, setRequiredSeller] = useState<RequiredSeller[]>([]);
  const [providedBuyer, setProvidedBuyer] = useState<ProvidedBuyer[]>([]);
  const [fileFormat, setFileFormat] = useState<FileFormat[]>([]);
  const [requestDetail, setRequestDetail] = useState("");
  const [requestAttachment, setRequestAttachment] = useState(""); // file name only
  const [referenceUrl, setReferenceUrl] = useState("");
  const [budget, setBudget] = useState<number | "">("");
  const [proposalDueDate, setProposalDueDate] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");

  useEffect(() => {
    if (serviceId) {
      dispatch(getServiceById(serviceId));
    }
  }, [dispatch, serviceId]);

  // Helpers
  const toggleInArray = <T extends string>(
    arr: T[],
    setArr: (v: T[]) => void,
    val: T
  ) => {
    setArr(arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val]);
  };

  const isValidUrl = (v: string) => {
    if (!v) return true;
    try {
      const u = new URL(v);
      return !!u.protocol && !!u.host;
    } catch {
      return false;
    }
  };

  const canSendRequest = useMemo(() => {
    return (
      requestTitle.trim().length > 0 &&
      requestType.length > 0 &&
      useWebsites.length > 0 &&
      requiredPages.length > 0 &&
      numPage !== "" &&
      Number(numPage) > 0 &&
      requiredSeller.length > 0 &&
      providedBuyer.length > 0 &&
      requestDetail.trim().length > 0 &&
      requestDetail.length <= FORM_LIMITS.REQUEST_DETAIL_MAX_LENGTH &&
      isValidUrl(referenceUrl) &&
      budget !== "" &&
      Number(budget) >= 0 &&
      deliveryDate !== ""
    );
  }, [
    requestTitle,
    requestType,
    useWebsites,
    requiredPages,
    numPage,
    requiredSeller,
    providedBuyer,
    requestDetail,
    referenceUrl,
    budget,
    deliveryDate,
  ]);

  // Calculate form completion percentage with detailed tracking
  const formCompletionData = useMemo(() => {
    const requiredFields = [
      { name: "タイトル", completed: requestTitle.trim().length > 0 },
      { name: "依頼種別", completed: requestType.length > 0 },
      { name: "サイト用途", completed: useWebsites.length > 0 },
      { name: "必要ページ", completed: requiredPages.length > 0 },
      { name: "ページ数", completed: numPage !== "" && Number(numPage) > 0 },
      { name: "出品者依頼内容", completed: requiredSeller.length > 0 },
      { name: "購入者提供内容", completed: providedBuyer.length > 0 },
      { name: "詳細情報", completed: requestDetail.trim().length > 0 },
      { name: "予算", completed: budget !== "" && Number(budget) >= 0 },
      { name: "納期", completed: deliveryDate !== "" },
    ];

    const completedFields = requiredFields.filter(
      (field) => field.completed
    ).length;
    const percentage = Math.round(
      (completedFields / requiredFields.length) * 100
    );

    return {
      percentage,
      completedFields,
      totalFields: requiredFields.length,
      fields: requiredFields,
    };
  }, [
    requestTitle,
    requestType,
    useWebsites,
    requiredPages,
    numPage,
    requiredSeller,
    providedBuyer,
    requestDetail,
    budget,
    deliveryDate,
  ]);

  const basePrice = useMemo(() => {
    const p = Number(service?.price ?? 0);
    return Number.isFinite(p) ? p : 0;
  }, [service]);

  const handleAdvance = async () => {
    if (step === 1 && canSendRequest) {
      try {
        const form = new FormData();
        form.append("requestTitle", requestTitle);
        form.append("requestIndustry", requestIndustry || "");
        requestType.forEach((v) => form.append("requestType", v));
        useWebsites.forEach((v) => form.append("useWebsites", v));
        requiredPages.forEach((v) => form.append("requiredPages", v));
        if (numPage !== "") form.append("numPage", String(numPage));
        form.append("targetAge", targetAge || "");
        form.append("targetGender", targetGender || "");
        form.append("color", color || "");
        providedBuyer.forEach((v) => form.append("providedBuyer", v));
        requiredSeller.forEach((v) => form.append("requiredSeller", v));
        fileFormat.forEach((v) => form.append("fileFormat", v));
        form.append("requestDetail", requestDetail);
        form.append("referenceUrl", referenceUrl || "");
        if (budget !== "") form.append("budget", String(budget));
        if (proposalDueDate) form.append("proposalDueDate", proposalDueDate);
        if (deliveryDate) form.append("deliveryDate", deliveryDate);

        // Note: actual files not stored in state; input uses native element.
        // If needed, we can wire the file input to capture FileList.

        await createBuyRequest(serviceId as string, form, token);
        setStep(2);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 1000);
      } catch {
        setShowToast(true);
        setTimeout(() => setShowToast(false), 1500);
        return;
      }
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
        navigate(`/service/${serviceId}`);
      }, 1200);
    }
  };

  return (
    <Layout>
      <Toast
        type="success"
        message={
          step === 1
            ? "依頼を送信しました（デモ）。"
            : step === 3
            ? "購入が完了しました（デモ）。"
            : ""
        }
        isVisible={showToast}
        onClose={() => setShowToast(false)}
        duration={1200}
      />

      <div className="max-w-[1200px] mx-auto space-y-8 p-4">
        {/* Header */}
        <div className=" bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-white p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                依頼と購入フロー
              </h1>
              <p className="text-white/90 text-sm mt-1">
                3つのステップで簡単に見積もり依頼から購入まで完了できます。
              </p>
            </div>
          </div>
        </div>

        {/* Step Progress */}
        <div className="flex flex-row items-center justify-center">
          <div className="flex flex-row items-center">
            <Step index={1} active={step >= 1} title={STEP_TITLES[0]} />
            <Step index={2} active={step >= 2} title={STEP_TITLES[1]} />
            <Step
              index={3}
              active={step >= 3}
              title={STEP_TITLES[2]}
              isLast={true}
            />
          </div>
        </div>

        {/* Service summary */}
        <Card className="p-6  shadow-lg border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            お見積もり依頼
          </h1>
          {loading || !service ? (
            <p className="text-gray-500">読み込み中...</p>
          ) : (
            <div className="flex flex-row gap-5 items-start">
              {service.images?.[0] && (
                <img
                  src={
                    service.providerAvatar && service.providerAvatar !== ""
                      ? `${
                          import.meta.env.VITE_API_BASE_URL ||
                          "http://192.168.137.84:4000"
                        }${service.providerAvatar}`
                      : "/img/avatar/default-avatar.png"
                  }
                  alt={service.title}
                  className="w-28 h-28 object-cover  shadow-sm"
                />
              )}
              <div className="flex flex-col flex-1">
                <div className="text-lg font-semibold text-gray-900">
                  {service.title}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {service.subTitle || ""}
                </div>
                <div className="flex flex-row mt-2 text-sm text-gray-800">
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700 mr-2">
                    納期 {service.deliveryTime} 日
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-700">
                    参考価格 ¥{basePrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          )}
        </Card>

        {/* STEP 1: Request form */}
        {step === 1 && (
          <Card className="p-8 space-y-10 shadow-xl border-gray-200">
            {/* Form Progress */}
            <FormProgress
              percentage={formCompletionData.percentage}
              completedFields={formCompletionData.completedFields}
              totalFields={formCompletionData.totalFields}
            />

            <div className="flex flex-col space-y-3">
              <label className="flex items-center text-base font-semibold text-gray-800">
                タイトル{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <Input
                value={requestTitle}
                onChange={(e) => setRequestTitle(e.target.value)}
                placeholder="依頼のタイトルを入力してください"
                className="py-3"
              />
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                業界{" "}
                <Badge variant="optional" className="ml-2">
                  任意
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {INDUSTRIES.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="radio"
                      name="industry"
                      checked={requestIndustry === opt}
                      onChange={() => setRequestIndustry(opt)}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                依頼種別{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <div className="flex flex-row flex-wrap gap-4">
                {REQUEST_TYPES.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={requestType.includes(opt)}
                      onChange={() =>
                        toggleInArray(requestType, setRequestType, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                サイト用途{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {USE_WEBSITES.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={useWebsites.includes(opt)}
                      onChange={() =>
                        toggleInArray(useWebsites, setUseWebsites, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                必要ページ{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {REQUIRED_PAGES.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={requiredPages.includes(opt)}
                      onChange={() =>
                        toggleInArray(requiredPages, setRequiredPages, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col space-y-3">
                  <label className="flex items-center text-base font-semibold text-gray-800">
                    ページ数{" "}
                    <Badge variant="required" className="ml-2">
                      必須
                    </Badge>
                  </label>
                  <Input<number | "">
                    type="number"
                    value={numPage}
                    onChange={(e) => {
                      const v = e.target.value;
                      setNumPage(v === "" ? "" : Number(v));
                    }}
                    placeholder="0"
                    className="py-3"
                  />
                </div>
                <div className="flex flex-col space-y-3">
                  <label className="flex items-center text-base font-semibold text-gray-800">
                    ターゲット年齢{" "}
                    <Badge variant="optional" className="ml-2">
                      任意
                    </Badge>
                  </label>
                  <Input
                    value={targetAge}
                    onChange={(e) => setTargetAge(e.target.value)}
                    placeholder="例：20代、30-40代など"
                    className="py-3"
                  />
                </div>
                <div className="flex flex-col space-y-3">
                  <label className="flex items-center text-base font-semibold text-gray-800">
                    ターゲット性別{" "}
                    <Badge variant="optional" className="ml-2">
                      任意
                    </Badge>
                  </label>
                  <Input
                    value={targetGender}
                    onChange={(e) => setTargetGender(e.target.value)}
                    placeholder="男性 / 女性 / 混合"
                    className="py-3"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                イメージカラー{" "}
                <Badge variant="optional" className="ml-2">
                  任意
                </Badge>
              </label>
              <div className="flex flex-col space-y-2">
                {COLORS.map((opt) => {
                  const getColorSwatch = (colorName: string) => {
                    const colorMap: { [key: string]: string } = {
                      赤: "bg-red-500",
                      青: "bg-blue-400",
                      緑: "bg-green-400",
                      "黄/オレンジ": "bg-yellow-400",
                      ピンク: "bg-pink-500",
                      茶: "bg-amber-700",
                      黒: "bg-gray-800",
                      特になし: "bg-gray-200",
                    };
                    return colorMap[colorName] || "bg-gray-200";
                  };

                  const getColorDescription = (colorName: string) => {
                    const descriptions: { [key: string]: string } = {
                      赤: "(情熱、若々しさ、温かみ)",
                      青: "(爽やか、信頼感、クール)",
                      緑: "(健康的、自然)",
                      "黄/オレンジ": "(ポップ、活発)",
                      ピンク: "(可愛い、若々しい、女性的)",
                      茶: "(自然、モダン、高級感)",
                      黒: "(重厚、シック、高級感)",
                      特になし: "",
                    };
                    return descriptions[colorName] || "";
                  };

                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-3 p-2 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <input
                        type="radio"
                        name="color"
                        checked={color === opt}
                        onChange={() => setColor(opt)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-800">
                        {opt} {getColorDescription(opt)}
                      </span>
                      {opt !== "特になし" && (
                        <div
                          className={`w-4 h-4 ${getColorSwatch(
                            opt
                          )} rounded-sm ml-auto`}
                        ></div>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                出品者に依頼したい内容{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {REQUIRED_SELLER.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={requiredSeller.includes(opt)}
                      onChange={() =>
                        toggleInArray(requiredSeller, setRequiredSeller, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                購入者が提供するもの{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {PROVIDED_BUYER.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={providedBuyer.includes(opt)}
                      onChange={() =>
                        toggleInArray(providedBuyer, setProvidedBuyer, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <label className="flex items-center text-base font-semibold text-gray-800">
                納品ファイル形式{" "}
                <Badge variant="optional" className="ml-2">
                  任意
                </Badge>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
                {FILE_FORMATS.map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-3 p-3  hover:border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={fileFormat.includes(opt)}
                      onChange={() =>
                        toggleInArray(fileFormat, setFileFormat, opt)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-800">{opt}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col space-y-3">
              <label className="flex items-center text-base font-semibold text-gray-800">
                目的・背景・詳細情報{" "}
                <Badge variant="required" className="ml-2">
                  必須
                </Badge>
              </label>
              <TextArea
                value={requestDetail}
                onChange={(e) => setRequestDetail(e.target.value)}
                className="h-40 py-3"
                placeholder="目的、背景、詳細を入力してください..."
              />
              <div
                className={`flex flex-row justify-end text-sm ${
                  requestDetail.length > FORM_LIMITS.REQUEST_DETAIL_MAX_LENGTH
                    ? "text-red-600"
                    : "text-gray-500"
                }`}
              >
                {requestDetail.length} / {FORM_LIMITS.REQUEST_DETAIL_MAX_LENGTH}
              </div>
            </div>

            <div className="flex flex-col space-y-3">
              <label className="flex items-center text-base font-semibold text-gray-800">
                添付ファイル{" "}
                <Badge variant="optional" className="ml-2">
                  任意
                </Badge>
              </label>
              <div className="relative flex flex-col">
                <div className="border-2 border-dashed border-gray-300 p-8 text-center hover:border-gray-400 transition-colors duration-200">
                  <div className="flex flex-col items-center space-y-4">
                    {/* Upload Icon */}
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-green-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                    </div>

                    {/* Instructions */}
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        <span className="text-blue-600 font-medium cursor-pointer hover:underline">
                          クリック
                        </span>{" "}
                        または ドラッグ&ドロップでファイルをアップロード
                      </p>
                      <p className="text-xs text-gray-500">
                        最大ファイル数: {FILE_UPLOAD_CONSTRAINTS.MAX_FILES}
                        個。最大サイズ: {FILE_UPLOAD_CONSTRAINTS.MAX_SIZE_MB}
                        MB。
                      </p>
                    </div>

                    {/* Hidden file input */}
                    <input
                      type="file"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length > 0) {
                          setRequestAttachment(
                            files.map((f) => f.name).join(", ")
                          );
                        }
                      }}
                      accept={FILE_UPLOAD_CONSTRAINTS.ACCEPTED_TYPES}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>

                {/* File attachment details link */}
                <div className="flex flex-row justify-end mt-2">
                  <span className="text-xs text-gray-500">
                    ファイル添付の詳細は{" "}
                    <span className="text-blue-600 cursor-pointer hover:underline">
                      こちらをクリック
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col space-y-3">
              <label className="flex items-center text-base font-semibold text-gray-800">
                参考URL{" "}
                <Badge variant="optional" className="ml-2">
                  任意
                </Badge>
              </label>
              <Input
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://example.com"
                className="py-3"
              />
              {!isValidUrl(referenceUrl) && (
                <div className="text-sm text-red-600">
                  有効なURLを入力してください。
                </div>
              )}
            </div>

            <div className="flex flex-col space-y-6">
              <div className="flex flex-row flex-wrap items-start gap-6">
                <div className="flex flex-col space-y-3 flex-1 min-w-0">
                  <label className="flex items-center text-base font-semibold text-gray-800">
                    予算（円）{" "}
                    <Badge variant="required" className="ml-2">
                      必須
                    </Badge>
                  </label>
                  <Input<number | "">
                    type="number"
                    value={budget}
                    onChange={(e) => {
                      const v = e.target.value;
                      setBudget(v === "" ? "" : Number(v));
                    }}
                    placeholder="0"
                    className="py-3"
                  />
                </div>
                <div className="flex flex-col space-y-3 flex-1 min-w-0">
                  <DateInput
                    label="提案締切日（UTC+9）"
                    value={proposalDueDate}
                    onChange={(e) => setProposalDueDate(e.target.value)}
                    showCurrentData={true}
                  />
                </div>
                <div className="flex flex-col space-y-3 flex-1 min-w-0">
                  <DateInput
                    label="納期（UTC+9）"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required={true}
                    showCurrentData={true}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md"
                disabled={
                  !canSendRequest ||
                  requestDetail.length > FORM_LIMITS.REQUEST_DETAIL_MAX_LENGTH
                }
                onClick={handleAdvance}
              >
                リクエスト送信
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 2: Confirm */}
        {step === 2 && (
          <Card className="p-6 space-y-4  shadow-xl border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">提案を確認</h3>
            <p className="text-sm text-gray-600">
              以下の内容で提案を受け取りました（デモ）。問題なければ承認してください。
            </p>
            <div className="text-sm text-gray-800 space-y-2">
              <div>
                <span className="font-medium">タイトル:</span> {requestTitle}
              </div>
              <div>
                <span className="font-medium">業界:</span>{" "}
                {requestIndustry || "-"}
              </div>
              <div>
                <span className="font-medium">種類:</span>{" "}
                {requestType.join(", ")}
              </div>
              <div>
                <span className="font-medium">用途:</span>{" "}
                {useWebsites.join(", ")}
              </div>
              <div>
                <span className="font-medium">必要ページ:</span>{" "}
                {requiredPages.join(", ")}
              </div>
              <div>
                <span className="font-medium">ページ数:</span> {numPage}
              </div>
              <div>
                <span className="font-medium">ターゲット:</span>{" "}
                {targetAge || "-"} / {targetGender || "-"}
              </div>
              <div>
                <span className="font-medium">色イメージ:</span> {color || "-"}
              </div>
              <div>
                <span className="font-medium">出品者対応:</span>{" "}
                {requiredSeller.join(", ")}
              </div>
              <div>
                <span className="font-medium">購入者提供:</span>{" "}
                {providedBuyer.join(", ")}
              </div>
              <div>
                <span className="font-medium">納品形式:</span>{" "}
                {fileFormat.join(", ") || "-"}
              </div>
              <div>
                <span className="font-medium">詳細:</span>{" "}
                {requestDetail.slice(0, 160)}
                {requestDetail.length > 160 ? "..." : ""}
              </div>
              <div>
                <span className="font-medium">添付:</span>{" "}
                {requestAttachment || "-"}
              </div>
              <div>
                <span className="font-medium">参考URL:</span>{" "}
                {referenceUrl || "-"}
              </div>
              <div>
                <span className="font-medium">予算:</span> ¥
                {Number(budget || 0).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">納期:</span> {deliveryDate}
              </div>
            </div>
            <div className="pt-2 flex gap-3">
              <Button
                variant="outline"
                className="border-gray-300"
                onClick={() => setStep(1)}
              >
                戻る
              </Button>
              <Button
                className="bg-indigo-600 hover:bg-indigo-700 text-white shadow"
                onClick={handleAdvance}
              >
                承認して次へ
              </Button>
            </div>
          </Card>
        )}

        {/* STEP 3: Purchase placeholder (no payment) */}
        {step === 3 && (
          <Card className="p-6 space-y-4  shadow-xl border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">購入の確認</h3>
            <p className="text-sm text-gray-600">
              この提案を購入しますか？（支払い処理は含まれていません）
            </p>
            <div className="text-sm text-gray-800">
              合計参考価格: ¥{basePrice.toLocaleString()}
            </div>
            <div className="pt-2 flex gap-3">
              <Button
                variant="outline"
                className="border-gray-300"
                onClick={() => setStep(2)}
              >
                戻る
              </Button>
              <Button
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow"
                onClick={handleAdvance}
              >
                購入する（デモ）
              </Button>
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default BuyService;
