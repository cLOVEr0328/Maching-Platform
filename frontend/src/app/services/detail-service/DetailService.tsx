import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, Star, Clock, RefreshCw, User } from "lucide-react";

import Layout from "../../../components/layout/Layout";
import Button from "../../../components/atoms/Button";
import Card from "../../../components/atoms/Card";
import SpeedDial from "../../../components/atoms/SpeedDial";
import Toast from "../../../components/atoms/Toast";

import { getServiceDetailsByUserId } from "../../../api/services/serviceSlice";
import { AppDispatch } from "../../../api/store/store";
import { Service } from "../../../models/service";
import type { LancerProfile } from "../../../types/profile/lancerProfile";
import type { JobWithYearsType, SkillItemType } from "../../../types/profile";
import { LancerProfileModel } from "../../../models/profile/lancerProfile";

const DetailService = () => {
  const { serviceId } = useParams<{ serviceId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [serviceData, setServiceData] = useState<Service | null>(null);
  const [lancerProfile, setLancerProfile] = useState<LancerProfile | null>(
    null
  );
  const [lancerProfileModel, setLancerProfileModel] =
    useState<LancerProfileModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showErrorToast, setShowErrorToast] = useState(false);
  // Image preview (lightbox)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewIndex, setPreviewIndex] = useState<number>(0);
  const baseUrl = (import.meta.env.VITE_API_BASE_URL ||
    "http://192.168.137.84:4000") as string;

  useEffect(() => {
    const fetchServiceDetails = async () => {
      try {
        setLoading(true);

        // Get service data from localStorage (passed from ViewServices)
        const storedServiceData = localStorage.getItem("selectedServiceData");
        if (storedServiceData) {
          setServiceData(JSON.parse(storedServiceData));
        }

        // Get userId from localStorage
        const userId = localStorage.getItem("selectedServiceUserId");

        if (!userId) {
          throw new Error("サービスユーザーIDが見つかりません");
        }

        // Fetch lancer profile
        const profileResult = await dispatch(
          getServiceDetailsByUserId(userId)
        ).unwrap();

        console.log("Profile result from API:", profileResult);

        if (!profileResult) {
          throw new Error("プロフィールデータが見つかりません");
        }

        setLancerProfile(profileResult);

        // Transform the flat data structure to the expected nested structure
        const structuredData = {
          basicInfo: {
            avatar: profileResult.avatar || "",
            firstName: profileResult.firstName || "",
            lastName: profileResult.lastName || "",
            displayName: profileResult.displayName || "",
            gender: profileResult.gender || "男性",
            postalCode: profileResult.postalCode || "",
            address: profileResult.address || "",
            phone: profileResult.phone || "",
            language: profileResult.language || [],
            occupation: profileResult.occupation || "",
            businessArea: profileResult.businessArea || [],
            appealWord: profileResult.appealWord || "",
            selfIntroduction: profileResult.selfIntroduction || "",
          },
          workHistory: {
            experiencedOccupations: profileResult.experiencedOccupations || [],
            companyExperiences: profileResult.companyExperiences || [],
          },
          education: profileResult.education || [],
          toolLanguage: {
            languages: profileResult.languages || [],
            tools: profileResult.tools || [],
          },
          operatingConditions: {
            operatingConditions:
              profileResult.operatingConditions?.operatingConditions || [],
          },
          resume: {
            resume: profileResult.resumeUrl || "",
            skillSheet: profileResult.skillSheetUrl || "",
          },
        };

        console.log("Structured data:", structuredData);
        console.log(
          "Basic info displayName:",
          structuredData.basicInfo.displayName
        );
        console.log(
          "Basic info firstName:",
          structuredData.basicInfo.firstName
        );
        console.log("Basic info lastName:", structuredData.basicInfo.lastName);

        // Create model instance with properly structured data
        const profileModel = new LancerProfileModel(structuredData);
        console.log(
          "Profile model displayName:",
          profileModel.getDisplayName()
        );
        console.log("Profile model fullName:", profileModel.getFullName());
        console.log(
          "Profile model basicInfo:",
          profileModel.getBasicInfo().getData()
        );
        setLancerProfileModel(profileModel);
      } catch (err) {
        console.error("Failed to fetch service details:", err);
        setError("サービス詳細の読み込みに失敗しました");
        setShowErrorToast(true);
      } finally {
        setLoading(false);
      }
    };

    fetchServiceDetails();
  }, [dispatch, serviceId]);

  const renderStarRating = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Star key="half" className="w-4 h-4 fill-yellow-400 text-yellow-400" />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />);
    }

    return (
      <div className="flex items-center gap-1">
        {stars}
        <span className="text-sm text-gray-600 ml-1">({rating})</span>
      </div>
    );
  };

  const formatPrice = (price: number) => {
    return `¥${price.toLocaleString()}`;
  };

  // Utility function to safely get display name
  const getDisplayName = () => {
    console.log("getDisplayName called");
    console.log("lancerProfileModel:", lancerProfileModel);
    console.log("lancerProfile:", lancerProfile);

    if (lancerProfileModel?.getDisplayName()) {
      console.log(
        "Using model displayName:",
        lancerProfileModel.getDisplayName()
      );
      return lancerProfileModel.getDisplayName();
    }
    if (lancerProfile?.displayName) {
      console.log("Using raw displayName:", lancerProfile.displayName);
      return lancerProfile.displayName;
    }
    const fullName = `${lancerProfile?.firstName || ""} ${
      lancerProfile?.lastName || ""
    }`.trim();
    if (fullName) {
      console.log("Using fullName:", fullName);
      return fullName;
    }
    console.log("Using fallback: ない");
    return "ない";
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">サービス詳細を読み込み中...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!serviceData) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              データが見つかりません
            </h2>
            <p className="text-gray-600 mb-4">
              サービスデータを読み込めません。
            </p>
            <Button onClick={() => navigate(-1)}>戻る</Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Error Toast */}
      <Toast
        type="error"
        message={error || "サービス詳細の読み込みに失敗しました"}
        isVisible={showErrorToast}
        onClose={() => setShowErrorToast(false)}
        duration={5000}
      />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <div className="mb-6">
            <Button
              variant="outline"
              onClick={() => navigate("/view-services")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              サービス一覧に戻る
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Section - Service Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Service Header */}
              <Card className="p-6">
                <div className="space-y-4">
                  <div>
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      {serviceData.category}
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 line-clamp-3">
                    {serviceData.title}
                  </h1>
                  <p className="text-lg text-gray-600 line-clamp-2">
                    {serviceData.subTitle}
                  </p>

                  <div className="flex items-center gap-6">
                    {serviceData.rating && renderStarRating(serviceData.rating)}
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{serviceData.proposals}件の提案</span>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Service Images */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  サービス画像
                </h2>
                <div className="flex flex-col md:flex-row gap-4 items-start">
                  {/* Main Image - left */}
                  <div className="flex-1 w-full">
                    <div className="w-full h-[420px] bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                      <img
                        src={`${baseUrl}${serviceData.images[0]}`}
                        alt="メインサービス画像"
                        className="max-h-full max-w-full object-contain cursor-zoom-in"
                        onClick={() => {
                          setPreviewIndex(0);
                          setIsPreviewOpen(true);
                        }}
                      />
                    </div>
                  </div>

                  {/* Thumbnails - right as flex-col */}
                  {serviceData.images.length > 1 && (
                    <div className="w-full md:w-40 max-h-[420px] overflow-auto">
                      <div className="flex md:flex-col gap-3">
                        {serviceData.images
                          .slice(1)
                          .map((image: string, index: number) => (
                            <button
                              key={index}
                              type="button"
                              className="block w-24 md:w-full"
                              onClick={() => {
                                setPreviewIndex(index + 1);
                                setIsPreviewOpen(true);
                              }}
                            >
                              <img
                                src={`${baseUrl}${image}`}
                                alt={`サービス画像 ${index + 2}`}
                                className="w-full h-20 object-cover rounded-lg hover:opacity-80 transition"
                              />
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Service Details */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  サービス詳細
                </h2>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">納期</p>
                      <p className="font-medium">
                        {serviceData.deliveryTime}日
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <RefreshCw className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">修正回数</p>
                      <p className="font-medium">{serviceData.revisions}回</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Job Description */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  仕事内容
                </h2>
                <p className="text-gray-700 leading-relaxed line-clamp-6">
                  {serviceData.description}
                </p>
              </Card>
            </div>

            {/* Right Section - Price and Lancer Profile */}
            <div className="space-y-6">
              {/* Price Card */}
              <Card className="p-6">
                <div className="text-center space-y-4">
                  <div>
                    <span className="text-3xl font-bold text-green-600">
                      {formatPrice(serviceData.price)}
                    </span>
                    <p className="text-gray-500">固定価格</p>
                  </div>
                  <Button
                    variant="primary"
                    fullWidth
                    size="lg"
                    onClick={() => navigate(`/service/${serviceId}/buy`)}
                  >
                    ランサーに連絡
                  </Button>
                  <Button variant="outline" fullWidth>
                    お気に入りに保存
                  </Button>
                </div>
              </Card>

              {/* Lancer Profile */}
              <Card className="p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  ランサーについて
                </h2>
                <div className="flex items-center gap-4 mb-6">
                  <img
                    src={
                      lancerProfileModel?.getAvatarUrl() &&
                      lancerProfileModel.getAvatarUrl() !== ""
                        ? `${
                            import.meta.env.VITE_API_BASE_URL ||
                            "http://192.168.137.84:4000"
                          }${lancerProfileModel.getAvatarUrl()}`
                        : "/img/avatar/default-avatar.png"
                    }
                    alt="ランサーアバター"
                    className="w-16 h-16 rounded-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/img/avatar/default-avatar.png";
                    }}
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {getDisplayName()}
                    </h3>
                    <p className="text-gray-600 capitalize">
                      {lancerProfile?.gender || "ない"}
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">自己紹介</h4>
                  <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
                    {lancerProfile?.selfIntroduction || "ない"}
                  </p>
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">事業分野</h4>
                  {lancerProfile?.businessArea &&
                  lancerProfile.businessArea.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {lancerProfile.businessArea.map(
                        (area: string, index: number) => (
                          <span
                            key={index}
                            className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
                          >
                            {area}
                          </span>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm">ない</p>
                  )}
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">経験職種</h4>
                  {lancerProfile?.experiencedOccupations &&
                  lancerProfile.experiencedOccupations.length > 0 ? (
                    <div className="space-y-2">
                      {lancerProfile.experiencedOccupations.map(
                        (occupation: JobWithYearsType, index: number) => (
                          <div
                            key={index}
                            className="flex justify-between items-center"
                          >
                            <span className="text-sm text-gray-700">
                              {occupation.job}
                            </span>
                            <span className="text-sm text-gray-500">
                              {occupation.years}年
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm">ない</p>
                  )}
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">
                    ツール・言語
                  </h4>
                  {(lancerProfile?.tools && lancerProfile.tools.length > 0) ||
                  (lancerProfile?.languages &&
                    lancerProfile.languages.length > 0) ? (
                    <div className="space-y-3">
                      {lancerProfile?.tools &&
                        lancerProfile.tools.length > 0 && (
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-1">
                              ツール
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              {lancerProfile.tools.map(
                                (tool: SkillItemType, index: number) => (
                                  <span
                                    key={index}
                                    className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded"
                                  >
                                    {tool.name} ({tool.level})
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      {lancerProfile?.languages &&
                        lancerProfile.languages.length > 0 && (
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-1">
                              言語
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              {lancerProfile.languages.map(
                                (language: SkillItemType, index: number) => (
                                  <span
                                    key={index}
                                    className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded"
                                  >
                                    {language.name} ({language.level})
                                  </span>
                                )
                              )}
                            </div>
                          </div>
                        )}
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm">ない</p>
                  )}
                </div>

                <div className="mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">稼働条件</h4>
                  {lancerProfile?.operatingConditions &&
                  lancerProfile.operatingConditions.operatingConditions &&
                  lancerProfile.operatingConditions.operatingConditions.length >
                    0 ? (
                    (() => {
                      const ocItem =
                        lancerProfile.operatingConditions!
                          .operatingConditions[0];
                      return (
                        <div className="space-y-2 text-sm">
                          {ocItem.workingDaysPerWeek ? (
                            <div className="flex justify-between">
                              <span className="text-gray-600">稼働日数:</span>
                              <span className="text-gray-900">
                                {ocItem.workingDaysPerWeek}
                              </span>
                            </div>
                          ) : null}
                          {ocItem.dailyOperatingHours ? (
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                1日あたりの稼働時間:
                              </span>
                              <span className="text-gray-900">
                                {ocItem.dailyOperatingHours}
                              </span>
                            </div>
                          ) : null}
                          {ocItem.operatingCost?.hourlyRate ? (
                            <div className="flex justify-between">
                              <span className="text-gray-600">時給:</span>
                              <span className="text-gray-900">
                                ¥
                                {ocItem.operatingCost.hourlyRate.toLocaleString()}
                              </span>
                            </div>
                          ) : null}
                          {ocItem.operatingCost?.monthlyPrice ? (
                            <div className="flex justify-between">
                              <span className="text-gray-600">月額料金:</span>
                              <span className="text-gray-900">
                                ¥
                                {ocItem.operatingCost.monthlyPrice.toLocaleString()}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      );
                    })()
                  ) : (
                    <p className="text-gray-700 text-sm">ない</p>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Lightbox */}
      {isPreviewOpen && serviceData && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setIsPreviewOpen(false)}
        >
          <button
            type="button"
            className="absolute top-4 right-4 text-white text-2xl"
            onClick={() => setIsPreviewOpen(false)}
          >
            ×
          </button>
          <button
            type="button"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white text-3xl"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewIndex(
                (prev) =>
                  (prev - 1 + serviceData.images.length) %
                  serviceData.images.length
              );
            }}
          >
            ‹
          </button>
          <img
            src={`${baseUrl}${serviceData.images[previewIndex]}`}
            alt="プレビュー"
            className="max-h-[85vh] max-w-[90vw] object-contain rounded"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white text-3xl"
            onClick={(e) => {
              e.stopPropagation();
              setPreviewIndex((prev) => (prev + 1) % serviceData.images.length);
            }}
          >
            ›
          </button>
        </div>
      )}

      {/* Speed Dial Navigation */}
      <SpeedDial />
    </Layout>
  );
};

export default DetailService;
