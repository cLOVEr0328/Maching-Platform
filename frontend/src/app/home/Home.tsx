import Layout from "../../components/layout/Layout";
import Button from "../../components/atoms/Button";
import Card from "../../components/atoms/Card";
import Input from "../../components/atoms/Input";
import Select from "../../components/atoms/Select";
import TextArea from "../../components/atoms/TextArea";
import { useSelector, useDispatch } from "react-redux";
import {
  selectIsAuthenticated,
  logout,
  selectAuthStatus,
  selectUser,
} from "../../api/auth/authSlice";
import { selectBasicInfoModel } from "../../api/profile/basicSlice";
import { getBasicInfo } from "../../api/profile/basicSlice";
import { AppDispatch } from "../../api/store/store";
import { LogOutIcon, User, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useEffect } from "react";
import ConfirmModal from "../../components/molecules/modal/ConfirmModal";

const Home = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authStatus = useSelector(selectAuthStatus);
  const user = useSelector(selectUser);
  const basicInfo = useSelector(selectBasicInfoModel);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [pageTransition, setPageTransition] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Handle page transition when authentication state changes
  useEffect(() => {
    if (!isAuthenticated && authStatus === "idle") {
      setPageTransition(true);

      // Reset transition after animation completes
      setTimeout(() => {
        setPageTransition(false);
      }, 1500);
    }
  }, [isAuthenticated, authStatus]);

  // Fetch basic info when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(getBasicInfo());
    }
  }, [isAuthenticated, user, dispatch]);

  // Handle clicking outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".avatar-dropdown")) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showDropdown]);

  const confirmLogout = () => setShowLogoutConfirm(true);
  const doLogout = () => {
    // Dispatch logout action (removes token from localStorage and Redux state)
    dispatch(logout());
    setShowLogoutConfirm(false);
    setShowDropdown(false);
    // Navigate to home page
    navigate("/", { replace: true });
  };

  const handleProfileClick = () => {
    navigate("/profile");
    setShowDropdown(false);
  };

  return (
    <Layout>
      {/* Logout confirm modal */}
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="ログアウトの確認"
        message="本当にログアウトしますか？"
        confirmText="ログアウト"
        cancelText="キャンセル"
        onConfirm={doLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
      <div className="text-center">
        {/* First Section - Hero with tech-hands-coding.png background */}
        <div className="relative min-h-screen flex items-center  overflow-hidden">
          {/* Background Image Container - Full First Section */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url(/img/firstpage.jpg)",
            }}
          ></div>

          {/* Dark Overlay for Better Text Readability */}
          <div
            className={`absolute inset-0 transition-all duration-1500 ease-in-out ${
              pageTransition ? "background-opacity-fade" : "bg-black/30"
            }`}
          ></div>

          {/* Subtle Pattern Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:60px_60px]"></div>

          {/* Top Navigation Bar - Positioned over background image */}
          <nav className="absolute top-0 left-0 right-0 z-50 backdrop-blur-xl shadow-lg border-b border-white/20">
            <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-20">
                {/* Logo/Brand - Top Left */}
                <div className="flex items-center gap-4">
                  <div className="relative">
                    {/* Logo Image with transparent border */}
                    <div className="p-1 bg-white/20 rounded-full border border-white/30">
                      <img
                        src="/img/logo.png"
                        alt="JCB Logo"
                        className="h-16 w-16 object-contain rounded-full"
                      />
                    </div>
                  </div>
                  <h1 className="text-2xl font-bold text-white tracking-wider drop-shadow-lg">
                    Japan-China Bridge
                  </h1>
                </div>

                {/* Navigation Menu and Auth Buttons - Top Right */}
                <div className="flex items-center space-x-8">
                  {/* Navigation Links - Only show when authenticated */}
                  <div
                    className={`hidden md:flex items-center space-x-6 transition-all duration-500 ease-in-out ${
                      isAuthenticated
                        ? "opacity-100 transform translate-x-0"
                        : "opacity-0 transform -translate-x-10 pointer-events-none"
                    }`}
                  >
                    <a
                      href="/"
                      className="relative px-4 py-2 rounded-lg text-sm font-semibold text-white hover:text-white transition-all duration-200 group border border-transparent hover:border-white/40 hover:bg-white/10"
                    >
                      <span className="relative z-10">ホーム</span>
                    </a>

                    <a
                      href="/view-services"
                      className="relative px-4 py-2 rounded-lg text-sm font-semibold text-white/90 hover:text-white transition-all duration-200 group border border-transparent hover:border-white/40 hover:bg-white/10"
                    >
                      <span className="relative z-10">サービス</span>
                    </a>
                    <a
                      href="/match"
                      className="relative px-4 py-2 rounded-lg text-sm font-semibold text-white/90 hover:text-white transition-all duration-200 group border border-transparent hover:border-white/40 hover:bg-white/10"
                    >
                      <span className="relative z-10">マッチング</span>
                    </a>
                    <a
                      href="/about"
                      className="relative px-4 py-2 rounded-lg text-sm font-semibold text-white/90 hover:text-white transition-all duration-200 group border border-transparent hover:border-white/40 hover:bg-white/10"
                    >
                      <span className="relative z-10">会社概要</span>
                    </a>
                    <a
                      href="/contact"
                      className="relative px-4 py-2 rounded-lg text-sm font-semibold text-white/90 hover:text-white transition-all duration-200 group border border-transparent hover:border-white/40 hover:bg-white/10"
                    >
                      <span className="relative z-10">お問い合わせ</span>
                    </a>
                  </div>

                  {/* Auth Buttons - Show different buttons based on authentication */}
                  <div className="flex items-center space-x-3">
                    {isAuthenticated ? (
                      <div className="relative avatar-dropdown">
                        {/* Avatar Button */}
                        <button
                          onClick={() => setShowDropdown(!showDropdown)}
                          className="flex items-center space-x-2 p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-white/50"
                        >
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                            {basicInfo?.avatar ? (
                              <img
                                src={(() => {
                                  const v = basicInfo.avatar as string;

                                  // If avatar is default_avatar.png, use local frontend image
                                  if (v === "default_avatar.png") {
                                    return "/img/avatar/default-avatar.png";
                                  }

                                  const isAbsolute =
                                    v.startsWith("http") ||
                                    v.startsWith("data:");
                                  console.log(isAbsolute);

                                  return isAbsolute
                                    ? v
                                    : `${
                                        import.meta.env.VITE_API_BASE_URL ||
                                        "http://192.168.137.84:4000"
                                      }${v}`;
                                })()}
                                alt="User Avatar"
                                className="h-full w-full object-cover rounded-full"
                              />
                            ) : (
                              <span className="text-white font-semibold text-sm">
                                {user?.email?.charAt(0).toUpperCase() || "U"}
                              </span>
                            )}
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-white transition-transform duration-200 ${
                              showDropdown ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {/* Dropdown Menu */}
                        {showDropdown && (
                          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                            <div className="px-4 py-2 border-b border-gray-100">
                              <p className="text-sm font-semibold text-gray-900">
                                {basicInfo?.displayName ||
                                  user?.email?.split("@")[0]}
                              </p>
                              <p className="text-xs text-gray-500 capitalize">
                                {user?.role}
                              </p>
                            </div>

                            <button
                              onClick={handleProfileClick}
                              className="w-full flex items-center space-x-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                            >
                              <User className="w-4 h-4" />
                              <span>プロフィールを表示</span>
                            </button>

                            <div className="border-t border-gray-100 my-1"></div>

                            <button
                              onClick={confirmLogout}
                              className="w-full flex items-center space-x-3 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                            >
                              <LogOutIcon className="w-4 h-4" />
                              <span>ログアウト</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center space-x-3">
                        <a href="/login">
                          <Button
                            variant="primary"
                            className="rounded-full w-[100px] hover:bg-gray-500 bg-gray-600"
                          >
                            <span className="text-gray-200  font-bold text-[16px]">
                              ログイン
                            </span>
                          </Button>
                        </a>
                        <a href="/register">
                          <Button
                            variant="primary"
                            className="rounded-full w-[150px] hover:bg-gray-500 bg-gray-600"
                          >
                            <span className="text-gray-200  font-bold text-[16px]">
                              登録
                            </span>
                          </Button>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Mobile menu button */}
                  <div className="md:hidden">
                    <button className="text-white hover:text-white p-2 rounded-lg hover:bg:white/20 transition-colors duration-200 border border-white/40 backdrop-blur-sm">
                      <svg
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </nav>

          {/* Hero Content */}
          <div className="relative z-10">
            {/* Left-aligned content container */}
            <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-left">
                <h1
                  className={`text-8xl font-bold text-white mb-8 drop-shadow-2xl leading-tight title-glow title-float transition-all duration-1500 ease-in-out ${
                    pageTransition ? "text-fade" : ""
                  }`}
                >
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 gradient-shift">
                    JCB
                  </span>{" "}
                  へようこそ
                </h1>
                <p
                  className={`text-2xl text-white/95 mb-12 max-w-3xl leading-relaxed drop-shadow-lg font-medium welcome-fade-in transition-all duration-1500 ease-in-out ${
                    pageTransition ? "text-fade" : ""
                  }`}
                >
                  日本と中国を結ぶ最高のスキルマッチングプラットフォーム{" "}
                  <span className="text-yellow-300 font-semibold">日本</span> と{" "}
                  <span className="text-red-300 font-semibold">中国</span>を{" "}
                  <br />
                  革新的なテクノロジーで才能と機会を橋渡しします
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Second Section - Feature Cards with NO background image */}
        <div className="relative min-h-screen flex items-center overflow-hidden bg-white">
          {/* Feature Cards Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-800 mb-6">
                コア機能
              </h2>
              <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
                JCBが日本と中国のスキルマッチングのリーディングプラットフォームである理由を発見しましょう
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="group bg-white p-8 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 transition-all duration-300 border border-gray-100">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg
                    className="w-10 h-10 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  スマートマッチング
                </h3>
                <p className="text-gray-700 leading-relaxed text-lg">
                  AI駆動のスキルマッチングアルゴリズムで、国境を越えて適切な才能と完璧な機会を結びつけます
                </p>
              </Card>

              <Card className="group bg-white p-8 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 transition-all duration-300 border border-gray-100">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 via-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg
                    className="w-10 h-10 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  グローバルネットワーク
                </h3>
                <p className="text-gray-700 leading-relaxed text-lg">
                  日本と中国にまたがる広範なネットワークで、プロフェッショナル、企業、機会をシームレスに結びつけます
                </p>
              </Card>

              <Card className="group bg-white p-8 rounded-2xl shadow-2xl hover:shadow-3xl transform hover:-translate-y-3 transition-all duration-300 border border-gray-100">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-400 via-purple-500 to-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <svg
                    className="w-10 h-10 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">
                  検証済みスキル
                </h3>
                <p className="text-gray-700 leading-relaxed text-lg">
                  包括的なスキル検証システムで、質の高いマッチングと信頼できる関係を保証します
                </p>
              </Card>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">
                JCBプラットフォームを選ぶ理由
              </h2>
              <div className="grid md:grid-cols-4 gap-8">
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-teal-600 bg-clip-text text-transparent mb-2">
                    50K+
                  </div>
                  <div className="text-gray-600">マッチしたスキル</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-teal-600 bg-clip-text text-transparent mb-2">
                    10K+
                  </div>
                  <div className="text-gray-600">プロフェッショナル</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-teal-600 bg-clip-text text-transparent mb-2">
                    5K+
                  </div>
                  <div className="text-gray-600">企業</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold bg-gradient-to-r from-green-500 to-teal-600 bg-clip-text text-transparent mb-2">
                    95%
                  </div>
                  <div className="text-gray-600">成功率</div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-8 border border-green-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                接続の準備はできていますか？
              </h3>
              <p className="text-gray-600 mb-6">
                すでにJCBを使用して完璧なマッチを見つけている何千人ものプロフェッショナルや企業に参加しましょう
              </p>
              <div className="flex justify-center space-x-4">
                <Button variant="primary" size="lg">
                  始める
                </Button>
                <Button variant="outline" size="lg">
                  詳細を見る
                </Button>
              </div>
            </Card>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-gray-50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Card className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  お問い合わせ
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  スキルマッチングプラットフォームについてご質問がありますか？お気軽にお聞かせください。メッセージを送信していただければ、できるだけ早くお返事いたします。
                </p>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                {/* Contact Form */}
                <div className="space-y-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Send us a Message
                  </h3>
                  <form
                    className="space-y-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                    }}
                  >
                    <div className="grid md:grid-cols-2 gap-4">
                      <Input
                        id="firstName"
                        name="firstName"
                        label="First Name"
                        placeholder="Enter your first name"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                      <Input
                        id="lastName"
                        name="lastName"
                        label="Last Name"
                        placeholder="Enter your last name"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>

                    <Input
                      id="email"
                      name="email"
                      type="email"
                      label="Email Address"
                      placeholder="Enter your email address"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                    />

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Subject
                      </label>
                      <Select
                        value={subject}
                        onChange={(val) => setSubject(String(val))}
                        options={[
                          { value: "", label: "Select a subject" },
                          { value: "general", label: "General Inquiry" },
                          {
                            value: "partnership",
                            label: "Partnership Opportunity",
                          },
                          { value: "technical", label: "Technical Support" },
                          { value: "billing", label: "Billing Question" },
                          { value: "other", label: "Other" },
                        ]}
                      />
                    </div>

                    <TextArea
                      id="message"
                      name="message"
                      label="Message"
                      rows={4}
                      placeholder="Tell us how we can help you..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />

                    <Button type="submit" fullWidth size="lg">
                      Send Message
                    </Button>
                  </form>
                </div>

                {/* Contact Information */}
                <div className="space-y-8">
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    Contact Information
                  </h3>

                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          Office Address
                        </h4>
                        <p className="text-gray-600">
                          JCB Tower, 123 Business District
                          <br />
                          Tokyo, Japan 100-0001
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          Phone Number
                        </h4>
                        <p className="text-gray-600">
                          +81 3-1234-5678
                          <br />
                          +81 3-1234-5679
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          Email Address
                        </h4>
                        <p className="text-gray-600">
                          info@jcb-platform.com
                          <br />
                          support@jcb-platform.com
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          Business Hours
                        </h4>
                        <p className="text-gray-600">
                          Monday - Friday: 9:00 AM - 6:00 PM JST
                          <br />
                          Saturday: 9:00 AM - 1:00 PM JST
                          <br />
                          Sunday: Closed
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Social Media Links */}
                  <div className="pt-6 border-t border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Follow Us
                    </h4>
                    <div className="flex space-x-4">
                      <a
                        href="#"
                        className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center hover:scale-110 transition-transform duration-200"
                      >
                        <svg
                          className="w-5 h-5 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                        </svg>
                      </a>
                      <a
                        href="#"
                        className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center hover:scale-110 transition-transform duration-200"
                      >
                        <svg
                          className="w-5 h-5 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23z" />
                        </svg>
                      </a>
                      <a
                        href="#"
                        className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center hover:scale-110 transition-transform duration-200"
                      >
                        <svg
                          className="w-5 h-5 text-white"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.047-1.852-3.047-1.853 0-2.136 1.445-2.136 2.939v5.677H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;
