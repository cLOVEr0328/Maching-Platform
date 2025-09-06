import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Star, User, Search } from "lucide-react";

import Card from "../../../components/atoms/Card";
import Button from "../../../components/atoms/Button";
import Input from "../../../components/atoms/Input";
import SpeedDial from "../../../components/atoms/SpeedDial";
import Layout from "../../../components/layout/Layout";
import Pagination from "../../../components/atoms/Pagination";
import Select from "../../../components/atoms/Select";

import {
  CATEGORIES_WITH_SUBCATEGORIES,
  getSubCategories,
} from "../../../constants/categories";
import { Service } from "../../../models/service";

import {
  selectServicesLoading,
  selectServicesError,
  getPublishedServices,
  getPublishedState,
  clearError,
} from "../../../api/services/serviceSlice";
import { useSelector as useReduxSelector } from "react-redux";
import type { ServiceState } from "../../../api/services/serviceSlice";
import { AppDispatch } from "../../../api/store/store";

const ViewServices: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const loading = useSelector(selectServicesLoading);
  const error = useSelector(selectServicesError);
  const services = useSelector(getPublishedState);

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("");
  const [priceRange, setPriceRange] = useState<{ min: number; max: number }>({
    min: 500,
    max: 1000000,
  });
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [sortBy, setSortBy] = useState<
    "price" | "rating" | "createdAt" | "deliveryTime"
  >("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const pagination = useReduxSelector(
    (state: { services: ServiceState }) => state.services.pagination
  );

  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 10;

  useEffect(() => {
    dispatch(
      getPublishedServices({
        page,
        limit: itemsPerPage,
      })
    );

    return () => {
      dispatch(clearError());
    };
  }, [dispatch, page]);

  const [displayedServices, setDisplayedServices] = useState<Service[]>([]);

  // Filter services based on selected criteria
  useEffect(() => {
    if (!services) return;

    const filtered = services?.filter((service) => {
      // Only show published and active services
      if (!service.isPublished || service.status !== "active") return false;

      // Category filter
      if (selectedCategory && service.category !== selectedCategory)
        return false;

      // Subcategory filter
      if (selectedSubCategory && service.subCategory !== selectedSubCategory)
        return false;

      // Price range filter
      if (service.price < priceRange.min || service.price > priceRange.max)
        return false;

      // Rating filter
      if (((service as unknown as { rating?: number }).rating ?? 0) < minRating)
        return false;

      // Search query filter
      if (
        searchQuery &&
        !service.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !service.subTitle.toLowerCase().includes(searchQuery.toLowerCase())
      )
        return false;

      return true;
    });

    // Sort services
    filtered.sort((a, b) => {
      let aValue: number, bValue: number;

      switch (sortBy) {
        case "price":
          aValue = a.price;
          bValue = b.price;
          break;
        case "rating":
          aValue = (a as unknown as { rating?: number }).rating ?? 0;
          bValue = (b as unknown as { rating?: number }).rating ?? 0;
          break;
        case "deliveryTime":
          aValue = a.deliveryTime;
          bValue = b.deliveryTime;
          break;
        case "createdAt":
        default:
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setDisplayedServices(filtered);
  }, [
    services,
    selectedCategory,
    selectedSubCategory,
    priceRange,
    minRating,
    searchQuery,
    sortBy,
    sortOrder,
  ]);

  const handleCategoryChange = (categoryValue: string) => {
    setSelectedCategory(categoryValue);
    setSelectedSubCategory(""); // Reset subcategory when category changes
  };

  const handleSubCategoryChange = (subCategoryValue: string) => {
    setSelectedSubCategory(subCategoryValue);
  };

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedSubCategory("");
    setPriceRange({ min: 500, max: 1000000 });
    setMinRating(0);
    setSearchQuery("");
  };

  const handleDetailsClick = async (service: Service) => {
    try {
      console.log("Navigating to service details:", service._id);

      // Store the service data and userId for the detail page
      localStorage.setItem("selectedServiceUserId", service.userId);
      localStorage.setItem("selectedServiceData", JSON.stringify(service));

      // Navigate to the detail page
      navigate(`/service/${service._id}`);
    } catch (error) {
      console.error("Failed to navigate to service details:", error);
      // Handle error (show toast, etc.)
    }
  };

  const renderStarRating = (rating?: number) => {
    const value = Math.max(0, Math.min(5, Number(rating ?? 0)));
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, i) => {
          const fill = Math.max(0, Math.min(1, value - i));
          return (
            <div key={i} className="relative w-3 h-3">
              <Star className="w-3 h-3 text-gray-300" />
              {fill > 0 && (
                <div
                  className="absolute top-0 left-0 h-3 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                </div>
              )}
            </div>
          );
        })}
        <span className="text-xs font-medium text-gray-700">
          {value.toFixed(1)}
        </span>
      </div>
    );
  };

  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return `¥${(price / 1000).toFixed(0)}k`;
    }
    return `¥${price}`;
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">すべてのサービス</h1>
          <p className="text-gray-600 mt-2">
            才能豊かなフリーランサーからの素晴らしいサービスを発見しましょう
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800">サービスの読み込みエラー: {error}</p>
          </div>
        )}

        <div className="flex gap-8">
          {/* Left Sidebar - Filters */}
          <div className="w-[370px] flex-shrink-0">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  フィルター
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                  className="text-xs"
                >
                  すべてクリア
                </Button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  サービスを検索
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="サービスを検索..."
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  カテゴリー
                </label>
                <Select
                  value={selectedCategory}
                  onChange={(val) => handleCategoryChange(String(val))}
                  options={[
                    { value: "", label: "すべてのカテゴリー" },
                    ...CATEGORIES_WITH_SUBCATEGORIES.map(({ category }) => ({
                      value: category.value,
                      label: category.label,
                    })),
                  ]}
                  className="text-sm"
                />
              </div>

              {/* Subcategory Filter */}
              {selectedCategory && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    サブカテゴリー
                  </label>
                  <Select
                    value={selectedSubCategory}
                    onChange={(val) => handleSubCategoryChange(String(val))}
                    options={[
                      { value: "", label: "すべてのサブカテゴリー" },
                      ...getSubCategories(selectedCategory).map(
                        (subCategory) => ({
                          value: subCategory.value,
                          label: subCategory.label,
                        })
                      ),
                    ]}
                    className="text-sm"
                  />
                </div>
              )}

              {/* Price Range Filter */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  価格範囲 (¥)
                </label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={priceRange.min.toString()}
                    onChange={(e) =>
                      setPriceRange((prev) => ({
                        ...prev,
                        min: Math.max(500, parseInt(e.target.value) || 0),
                      }))
                    }
                    placeholder="最小"
                    className="w-20"
                  />
                  <span className="text-gray-500 self-center">-</span>
                  <Input
                    type="number"
                    value={priceRange.max.toString()}
                    onChange={(e) =>
                      setPriceRange((prev) => ({
                        ...prev,
                        max: Math.min(
                          1000000,
                          parseInt(e.target.value) || 1000000
                        ),
                      }))
                    }
                    placeholder="最大"
                    className="w-20"
                  />
                </div>
              </div>

              {/* Rating Filter */}
              <div className="mb-6 ">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  最低評価
                </label>
                <div className="flex gap-2  justify-center items-center">
                  {[0, 1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setMinRating(rating)}
                      className={`px-3 py-1  rounded-lg text-sm transition-colors ${
                        minRating === rating
                          ? "bg-green-50 text-green-700 border border-green-500"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-gray-200"
                      }`}
                    >
                      {rating === 0 ? "任意" : `${rating}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  並び替え
                </label>
                <Select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(val) => {
                    const [newSortBy, newSortOrder] = String(val).split(
                      "-"
                    ) as [
                      "price" | "rating" | "createdAt" | "deliveryTime",
                      "asc" | "desc"
                    ];
                    setSortBy(newSortBy);
                    setSortOrder(newSortOrder);
                  }}
                  options={[
                    { value: "createdAt-desc", label: "新着順" },
                    { value: "createdAt-asc", label: "古い順" },
                    { value: "price-asc", label: "価格: 安い順" },
                    { value: "price-desc", label: "価格: 高い順" },
                    { value: "rating-desc", label: "評価順" },
                    { value: "deliveryTime-asc", label: "納期順" },
                  ]}
                  className="text-sm"
                />
              </div>
            </Card>
          </div>

          {/* Main Content - Services Grid */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {displayedServices.length}件のサービスが見つかりました
                </h2>
                {selectedCategory && (
                  <p className="text-sm text-gray-600 mt-1">
                    カテゴリー:{" "}
                    {
                      CATEGORIES_WITH_SUBCATEGORIES.find(
                        (c) => c.category.value === selectedCategory
                      )?.category.label
                    }
                    {selectedSubCategory &&
                      ` > ${
                        getSubCategories(selectedCategory).find(
                          (sc) => sc.value === selectedSubCategory
                        )?.label
                      }`}
                  </p>
                )}
              </div>
            </div>

            {/* Services Grid */}
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">サービスを読み込み中...</p>
              </div>
            ) : displayedServices.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <Search className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  サービスが見つかりません
                </h3>
                <p className="text-gray-600">
                  {services && services.length > 0
                    ? "フィルターや検索条件を調整してみてください"
                    : "現在利用可能なサービスはありません"}
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {displayedServices.map((service) => (
                  <Card
                    key={service._id}
                    className="p-1 hover:shadow-lg transition-shadow cursor-pointer h-80 flex flex-col overflow-hidden"
                  >
                    {/* Service Image */}
                    <div className="mb-2.5 flex-shrink-0">
                      <img
                        src={`${
                          import.meta.env.VITE_API_BASE_URL ||
                          "http://192.168.137.84:4000"
                        }${
                          service.images[0] || "/img/avatar/default-avatar.png"
                        }`}
                        alt={service.title}
                        className="w-full h-28 object-cover rounded-lg"
                      />
                    </div>

                    {/* Service Info */}
                    <div className="space-y-1 flex flex-col flex-grow min-h-0">
                      {/* Title and Rating */}
                      <div className="flex-grow min-h-0">
                        <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">
                          {service.title}
                        </h3>
                        {/* subtitle removed as requested */}
                        {renderStarRating(service.rating)}
                      </div>
                      {/* Service Details */}
                      <div className="text-[11px] text-gray-600">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          <span>
                            {service.providerName ||
                              `Provider ID: ${service.userId}`}
                          </span>
                        </div>
                      </div>
                      {/* Price */}
                      <div className="pt-2.5 border-t border-gray-200 mt-auto flex-shrink-0">
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-green-600 gap-2">
                            {formatPrice(service.price)}
                          </span>
                          <Button
                            variant="primary"
                            size="sm"
                            className="px-1.5 py-1.5 text-xs"
                            onClick={() => handleDetailsClick(service)}
                          >
                            詳細
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  onPageChange={(p) => setPage(p)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Speed Dial Navigation */}
      <SpeedDial />
    </Layout>
  );
};

export default ViewServices;
