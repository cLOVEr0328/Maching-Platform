import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { Code2, Building2, ArrowLeftCircle } from "lucide-react";

import Layout from "../../components/layout/Layout";
import Button from "../../components/atoms/Button";
import Input from "../../components/atoms/Input";
import CheckBox from "../../components/atoms/CheckBox";
import RadioGroup from "../../components/atoms/RadioGroup";
import Card from "../../components/atoms/Card";
import Toast from "../../components/atoms/Toast";

import {
  register,
  clearError,
  selectAuthStatus,
  selectAuthError,
} from "../../api/auth/authSlice";
import { getBasicInfo } from "../../api/profile/basicSlice";
import { AppDispatch } from "../../api/store/store";

import { validateRegisterForm, RegisterFormData } from "../../utils/validation";

const Register = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Redux selectors
  const status = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthError);
  const isLoading = status === "loading";

  // Toast state
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState<string | null>(
    null
  );

  // Transition state
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [formData, setFormData] = useState<RegisterFormData>({
    role: "freelancer",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Account type options for RadioGroup
  const roleOptions = [
    {
      value: "freelancer",
      label: "フリーランサー",
      description: "プロジェクトと機会を探しています",
      icon: <Code2 className="w-6 h-6 text-blue-600" strokeWidth={2} />,
    },
    {
      value: "client",
      label: "クライアント",
      description: "プロジェクトのエンジニアを雇いたい",
      icon: <Building2 className="w-6 h-6 text-green-600" strokeWidth={2} />,
    },
  ];

  const handleInputChange = (
    field: keyof RegisterFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (error) {
      dispatch(clearError());
    }

    // Mark field as touched
    setTouched((prev) => ({ ...prev, [field]: true }));

    // Clear field-specific error
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("Form submitted with data:", formData);

    // Validate form
    const validation = validateRegisterForm(formData);
    setErrors(validation.errors);

    if (!validation.isValid) {
      // Mark all fields as touched to show errors
      setTouched({
        email: true,
        password: true,
        confirmPassword: true,
        terms: true,
        role: true,
      });
      console.log("Validation failed:", validation.errors);
      return;
    }

    console.log("Validation passed, calling register function...");

    try {
      // Call register function with proper payload type
      const result = await dispatch(
        register({
          email: formData.email,
          password: formData.password,
          role: formData.role,
        })
      ).unwrap();

      // Success - show notification and start transition
      console.log("Registration successful:", result);

      // Fetch basic info (including avatar) after successful registration
      try {
        await dispatch(getBasicInfo()).unwrap();
      } catch (error) {
        console.warn("Failed to fetch basic info after registration:", error);
      }

      setShowSuccessToast(true);

      // Start transition animation
      setIsTransitioning(true);

      // Wait for toast to show, then navigate with smooth transition
      setTimeout(() => {
        navigate("/", {
          replace: true,
          state: {
            fromAuth: true,
            transition: "slide-in",
          },
        });
      }, 1500);
    } catch (error: unknown) {
      // Enhanced error handling with specific error messages
      console.error("Registration failed:", error);

      let errorMessage = "登録に失敗しました。再試行してください。";

      // Handle different error types
      if (error && typeof error === "string") {
        errorMessage = error;
      } else if (error && typeof error === "object" && error !== null) {
        // Handle object errors (from API responses)
        const errorObj = error as Record<string, unknown>;
        if (typeof errorObj.message === "string") {
          errorMessage = errorObj.message;
        } else if (typeof errorObj.error === "string") {
          errorMessage = errorObj.error;
        } else if (
          errorObj.data &&
          typeof errorObj.data === "object" &&
          errorObj.data !== null &&
          typeof (errorObj.data as Record<string, unknown>).error === "string"
        ) {
          errorMessage = (errorObj.data as Record<string, unknown>)
            .error as string;
        }
      }

      // Map common error messages to user-friendly versions
      if (errorMessage.toLowerCase().includes("email already in use")) {
        errorMessage =
          "このメールアドレスは既に登録されています。別のメールアドレスを使用するか、ログインをお試しください。";
      } else if (
        errorMessage
          .toLowerCase()
          .includes("password must be at least 8 characters")
      ) {
        errorMessage = "パスワードは8文字以上で入力してください。";
      } else if (
        errorMessage.toLowerCase().includes("email and password are required")
      ) {
        errorMessage = "メールアドレスとパスワードを入力してください。";
      } else if (errorMessage.toLowerCase().includes("network error")) {
        errorMessage =
          "接続に失敗しました。インターネット接続を確認して再試行してください。";
      } else if (errorMessage.toLowerCase().includes("server error")) {
        errorMessage =
          "サーバーが一時的に利用できません。後でもう一度お試しください。";
      }

      setShowErrorToast(true);
      setErrorToastMessage(errorMessage);
    }
  };

  // Clear error when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Show error toast when Redux error changes
  useEffect(() => {
    if (error) {
      console.log("Redux error detected:", error);
      setShowErrorToast(true);
      setErrorToastMessage(error);
    }
  }, [error]);

  return (
    <Layout>
      {/* Success Toast Notification */}
      <Toast
        type="success"
        message="登録に成功しました！JCBプラットフォームへようこそ。"
        isVisible={showSuccessToast}
        onClose={() => setShowSuccessToast(false)}
        duration={3000}
      />

      {/* Error Toast Notification */}
      <Toast
        type="error"
        message={
          errorToastMessage || "登録に失敗しました。再試行してください。"
        }
        isVisible={showErrorToast}
        onClose={() => setShowErrorToast(false)}
        duration={5000}
      />

      <div
        className={`min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-8 px-4 sm:px-6 lg:px-8 transition-all duration-700 ease-in-out ${
          isTransitioning
            ? "opacity-0 scale-95 translate-y-4"
            : "opacity-100 scale-100 translate-y-0"
        }`}
      >
        <div className="max-w-4xl mx-auto w-full">
          <div
            className={`bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden relative transition-all duration-700 ease-in-out ${
              isTransitioning
                ? "transform -translate-y-8 scale-105"
                : "transform translate-y-0 scale-100"
            }`}
          >
            {/* Go Home Button - Top Left */}
            <Link
              to="/"
              className="absolute top-4 left-4 z-10 flex items-center space-x-2 px-3 py-2 bg-white/80 hover:bg-white text-gray-700 hover:text-gray-900 rounded-lg border border-gray-200 hover:border-gray-300 transition-all duration-200 backdrop-blur-sm shadow-sm hover:shadow-md"
            >
              <ArrowLeftCircle className="w-5 h-5" />
              <span className="text-sm font-medium">ホームに戻る</span>
            </Link>

            <div className="grid lg:grid-cols-2">
              {/* Left Side - Account Type Selection */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 flex flex-col justify-center">
                <div className="text-center">
                  <div className="flex justify-center mb-6">
                    <div className="p-3 bg-black/5 rounded-full border border-white/30">
                      <img
                        src="/img/logo.png"
                        alt="JCB Logo"
                        className="h-20 w-20 object-contain"
                      />
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">
                    JCBプラットフォームに参加
                  </h2>
                  <p className="text-gray-600 mb-8">
                    最高のエンジニアリング人材と協力するか、素晴らしいプロジェクトを見つけるために、アカウントタイプを選択してください。
                  </p>
                </div>

                <Card className="bg-white/70 backdrop-blur-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    アカウントタイプを選択
                  </h3>
                  <RadioGroup
                    name="role"
                    options={roleOptions}
                    value={formData.role}
                    onChange={(value) =>
                      handleInputChange(
                        "role",
                        value.toString() as "freelancer" | "client"
                      )
                    }
                  />
                  {touched.role && errors.role && (
                    <p className="text-red-500 text-sm mt-2">{errors.role}</p>
                  )}
                </Card>
              </div>

              {/* Right Side - Registration Form */}
              <div className="p-8 flex flex-col justify-center">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    アカウント作成
                  </h3>
                  <p className="text-gray-600">
                    すでにアカウントをお持ちですか？{" "}
                    <a
                      href="/login"
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      サインイン
                    </a>
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <Input
                    label="メールアドレス"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    error={touched.email ? errors.email : ""}
                    placeholder="メールアドレスを入力"
                    required
                  />

                  <Input
                    label="パスワード"
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      handleInputChange("password", e.target.value)
                    }
                    error={touched.password ? errors.password : ""}
                    placeholder="強力なパスワードを作成"
                    required
                  />

                  <Input
                    label="パスワード確認"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) =>
                      handleInputChange("confirmPassword", e.target.value)
                    }
                    error={
                      touched.confirmPassword ? errors.confirmPassword : ""
                    }
                    placeholder="パスワードを確認"
                    required
                  />

                  <CheckBox
                    label="利用規約とプライバシーポリシーに同意します"
                    checked={formData.terms}
                    onChange={(e) =>
                      handleInputChange("terms", e.target.checked)
                    }
                    error={touched.terms ? errors.terms : ""}
                  />

                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    loading={isLoading}
                    disabled={isLoading}
                    className="border-blue-200 hover:border-blue-400"
                    variant="outline"
                  >
                    {isLoading ? "アカウント作成中..." : "アカウント作成"}
                  </Button>
                </form>

                {/* Divider */}
                <div className="my-6">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-2 bg-white text-gray-500">
                        または
                      </span>
                    </div>
                  </div>
                </div>

                {/* Social Register Options */}
                <div className="space-y-3">
                  <button
                    type="button"
                    className="w-full flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:border-gray-400 transition-all duration-200 font-medium"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Googleで続行</span>
                  </button>

                  <div className="flex space-x-3">
                    <button
                      type="button"
                      className="flex-1 flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:border-gray-400 transition-all duration-200 font-medium"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                      </svg>
                      <span>Apple</span>
                    </button>

                    <button
                      type="button"
                      className="flex-1 flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:border-gray-400 transition-all duration-200 font-medium"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="#1877F2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                      <span>Facebook</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Register;
