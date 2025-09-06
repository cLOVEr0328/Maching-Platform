import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeftCircle } from "lucide-react";

import Layout from "../../components/layout/Layout";
import Button from "../../components/atoms/Button";
import Input from "../../components/atoms/Input";
import CheckBox from "../../components/atoms/CheckBox";
import Card from "../../components/atoms/Card";
import Toast from "../../components/atoms/Toast";

import {
  login,
  clearError,
  selectAuthStatus,
  selectAuthError,
} from "../../api/auth/authSlice";
import { getBasicInfo } from "../../api/profile/basicSlice";
import { AppDispatch } from "../../api/store/store";

const Login = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  // Redux selectors
  const status = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthError);
  const isLoading = status === "loading";

  // Toast state
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorToastMessage, setErrorToastMessage] = useState("");

  // Transition state
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [errors, setErrors] = useState({
    email: "",
    password: "",
    general: "",
  });

  const [touched, setTouched] = useState({
    email: false,
    password: false,
  });

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "メールアドレスは必須です";
    if (!emailRegex.test(email))
      return "有効なメールアドレスを入力してください";
    return "";
  };

  const validatePassword = (password: string) => {
    if (!password) return "パスワードは必須です";
    return "";
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (error) {
      dispatch(clearError());
    }

    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }

    if (errors.general) {
      setErrors((prev) => ({ ...prev, general: "" }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));

    let error = "";
    switch (field) {
      case "email":
        error = validateEmail(formData.email);
        break;
      case "password":
        error = validatePassword(formData.password);
        break;
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);

    setErrors({
      email: emailError,
      password: passwordError,
      general: "",
    });

    setTouched({
      email: true,
      password: true,
    });

    if (!emailError && !passwordError) {
      try {
        // Call login function with proper payload
        const result = await dispatch(
          login({
            email: formData.email,
            password: formData.password,
          })
        ).unwrap();

        // Success - show notification and start transition
        console.log("Login successful:", result);

        // Fetch basic info (including avatar) after successful login
        try {
          await dispatch(getBasicInfo()).unwrap();
        } catch (error) {
          console.warn("Failed to fetch basic info after login:", error);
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
        console.error("Login failed:", error);

        let errorMessage =
          "ログインに失敗しました。認証情報を確認して再試行してください。";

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
        if (errorMessage.toLowerCase().includes("invalid credentials")) {
          errorMessage =
            "メールアドレスまたはパスワードが正しくありません。認証情報を確認してください。";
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
        message="ログインに成功しました！JCBプラットフォームへようこそ。"
        isVisible={showSuccessToast}
        onClose={() => setShowSuccessToast(false)}
        duration={3000}
      />

      {/* Error Toast Notification */}
      <Toast
        type="error"
        message={
          errorToastMessage ||
          "ログインに失敗しました。認証情報を確認して再試行してください。"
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
        <div className="max-w-md mx-auto w-full">
          <Card
            className={`relative transition-all duration-700 ease-in-out ${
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

            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-2 bg-black/5 rounded-full border border-white/30">
                  <img
                    src="/img/logo.png"
                    alt="JCB Logo"
                    className="h-20 w-20 object-contain rounded-full"
                  />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                おかえりなさい
              </h1>
              <p className="text-gray-600">
                JCBアカウントにサインインしてください
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                type="email"
                id="email"
                name="email"
                label="メールアドレス"
                value={formData.email}
                placeholder="メールアドレスを入力"
                required
                error={touched.email ? errors.email : ""}
                onChange={(e) => handleInputChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
              />

              <Input
                type="password"
                id="password"
                name="password"
                label="パスワード"
                value={formData.password}
                placeholder="パスワードを入力"
                required
                error={touched.password ? errors.password : ""}
                onBlur={() => handleBlur("password")}
                onChange={(e) => handleInputChange("password", e.target.value)}
              />

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <CheckBox
                  id="rememberMe"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={(e) =>
                    handleInputChange("rememberMe", e.target.checked)
                  }
                  label="ログイン情報を記憶する"
                />
                <a
                  href="/forgot-password"
                  className="text-sm text-green-600 hover:text-green-700 font-medium"
                >
                  パスワードを忘れた方
                </a>
              </div>

              <Button
                className=" border border-blue-200 rounded-md hover:border-blue-400"
                type="submit"
                fullWidth
                size="lg"
                loading={isLoading}
                disabled={isLoading}
                variant="outline"
              >
                {isLoading ? "サインイン中..." : "ログイン"}
              </Button>
            </form>

            {/* Divider */}
            <div className="my-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">または</span>
                </div>
              </div>
            </div>

            {/* Social Login Options */}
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

              <button
                type="button"
                className="w-full flex items-center justify-center space-x-3 px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:border-gray-400 transition-all duration-200 font-medium"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M8.12 9.29L12 13.17l3.88-3.88c.39-.39 1.02-.39 1.41 0 .39.39.39 1.02 0 1.41l-4.59 4.59c-.39.39-1.02.39-1.41 0L6.7 10.7c-.39-.39-.39-1.02 0-1.41.39-.39 1.02-.39 1.42 0z" />
                </svg>
                <span>Twitterで続行</span>
              </button>
            </div>

            {/* Register Link */}
            <div className="text-center mt-6">
              <p className="text-sm text-gray-600">
                アカウントをお持ちでない方？{" "}
                <a
                  href="/register"
                  className="text-green-600 hover:text-green-700 font-medium"
                >
                  ここでサインアップ
                </a>
              </p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Login;
