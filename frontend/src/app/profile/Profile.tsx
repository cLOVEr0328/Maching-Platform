import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  User,
  GraduationCap,
  History,
  Upload,
  Settings,
  Code2,
} from "lucide-react";
import Layout from "../../components/layout/Layout";
import Button from "../../components/atoms/Button";
import BasicInformation from "../../components/molecules/profile-item/BasicInformation";
import EducationBackground from "../../components/molecules/profile-item/EducationBackground";
import WorkHistory from "../../components/molecules/profile-item/WorkHistory";
import ToolLanguage from "../../components/molecules/profile-item/ToolLanguage";
import OperatingConditions from "../../components/molecules/profile-item/OperatingConditions";
import Resume from "../../components/molecules/profile-item/Resume";
import ConfirmModal from "../../components/molecules/modal/ConfirmModal";
import SpeedDial from "../../components/atoms/SpeedDial";
import { BasicInfoType } from "../../types/profile/basicInfo";
import { BasicInfoModel } from "../../models/profile/basicInfo";
import { TabType } from "../../types/profile/tabTypes";
import { selectIsAuthenticated, selectUser } from "../../api/auth/authSlice";
import {
  // getBasicInfo,
  selectBasicInfoModel,
} from "../../api/profile/basicSlice";
// import { EducationType } from "../../types/profile/education";

const Profile = () => {
  const [activeTab, setActiveTab] = useState<TabType>("basic-information");
  const isEditingRef = useRef(false);
  const pendingTabRef = useRef<TabType | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  // const authStatus = useSelector(selectAuthStatus);
  const user = useSelector(selectUser);
  const headerBasicInfo = useSelector(selectBasicInfoModel);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      // dispatch(getBasicInfo());
    }
    const onEditing = (e: Event) => {
      const detail = (e as CustomEvent).detail as { isEditing?: boolean };
      if (detail && typeof detail.isEditing === "boolean") {
        isEditingRef.current = detail.isEditing;
      }
    };

    window.addEventListener("profile:editing", onEditing as EventListener);

    const onSaved = () => {
      if (pendingTabRef.current) {
        setActiveTab(pendingTabRef.current);
        pendingTabRef.current = null;
        isEditingRef.current = false;
        setConfirmOpen(false);
      }
    };

    window.addEventListener("profile:saved", onSaved as EventListener);

    return () => {
      window.removeEventListener("profile:editing", onEditing as EventListener);
      window.removeEventListener("profile:saved", onSaved as EventListener);
    };
  }, [dispatch, isAuthenticated, user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".avatar-dropdown")) {
        setShowDropdown(false);
      }
    };
    if (showDropdown)
      document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showDropdown]);

  const requestTabChange = (next: TabType) => {
    if (isEditingRef.current) {
      pendingTabRef.current = next;
      setConfirmOpen(true);
    } else {
      setActiveTab(next);
    }
  };

  const [basicInfo] = useState<BasicInfoType>(() =>
    new BasicInfoModel().getData()
  );

  const tabs = [
    {
      id: "basic-information" as TabType,
      label: "基本情報",
      icon: <User className="w-4 h-4" />,
    },
    {
      id: "work-history" as TabType,
      label: "職歴",
      icon: <History className="w-4 h-4" />,
    },
    {
      id: "educational-background" as TabType,
      label: "学歴",
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      id: "tools-and-languages" as TabType,
      label: "ツール・言語",
      icon: <Code2 className="w-4 h-4" />,
    },
    // {
    //   id: "skills-and-expertise" as TabType,
    //   label: "Skills and Areas of Expertise",
    //   icon: <Briefcase className="w-4 h-4" />,
    // },
    // {
    //   id: "qualifications" as TabType,
    //   label: "Qualifications",
    //   icon: <Badge className="w-4 h-4" />,
    // },
    // {
    //   id: "awards" as TabType,
    //   label: "Awards, Writings, and Lectures",
    //   icon: <BookOpen className="w-4 h-4" />,
    // },
    {
      id: "operating-conditions" as TabType,
      label: "稼働条件",
      icon: <Settings className="w-4 h-4" />,
    },
    {
      id: "resume" as TabType,
      label: "履歴書アップロード",
      icon: <Upload className="w-4 h-4" />,
    },
  ];

  const handleSave = () => {
    const model = new BasicInfoModel(basicInfo);
    // console.log(model.getData());
    const validation = model.validate();
    // console.log("basicInfo state:", basicInfo);
    if (validation.isValid) {
      // console.log("Saving profile data:", model.getData());
    } else {
      // console.error("Validation errors:", validation.errors);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "basic-information":
        return <BasicInformation />;

      case "educational-background":
        return <EducationBackground />;

      case "work-history":
        return <WorkHistory />;

      case "tools-and-languages":
        return <ToolLanguage />;

      // case "skills-and-expertise":
      //   return (
      //     <div className="space-y-6">
      //       <div className="bg-white rounded-lg p-6">
      //         <div className="flex justify-between items-center mb-4">
      //           <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
      //             <Wrench className="w-5 h-5" />
      //             Skills and Areas of Expertise
      //           </h2>
      //           <div className="flex space-x-3">
      //             <Button variant="outline" size="sm">
      //               Edit
      //             </Button>
      //             <Button variant="primary" size="sm" onClick={handleSave}>
      //               Save
      //             </Button>
      //           </div>
      //         </div>
      //         <p className="text-gray-600">
      //           Skills and areas of expertise section is under development.
      //           Content will be added soon.
      //         </p>
      //       </div>
      //     </div>
      //   );

      // case "qualifications":
      //   return (
      //     <div className="space-y-6">
      //       <div className="bg-white rounded-lg p-6">
      //         <div className="flex justify-between items-center mb-4">
      //           <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
      //             <Badge className="w-5 h-5" />
      //             Qualifications and Certifications
      //           </h2>
      //           <div className="flex space-x-3">
      //             <Button variant="outline" size="sm">
      //               Edit
      //             </Button>
      //             <Button variant="primary" size="sm" onClick={handleSave}>
      //               Save
      //             </Button>
      //           </div>
      //         </div>
      //         <p className="text-gray-600">
      //           Qualifications and certifications section is under development.
      //           Content will be added soon.
      //         </p>
      //       </div>
      //     </div>
      //   );

      // case "awards":
      //   return (
      //     <div className="space-y-6">
      //       <div className="bg-white rounded-lg p-6">
      //         <div className="flex justify-between items-center mb-4">
      //           <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
      //             <BookOpen className="w-5 h-5" />
      //             Awards, Writings, and Lectures
      //           </h2>
      //           <div className="flex space-x-3">
      //             <Button variant="outline" size="sm">
      //               Edit
      //             </Button>
      //             <Button variant="primary" size="sm" onClick={handleSave}>
      //               Save
      //             </Button>
      //           </div>
      //         </div>
      //         <p className="text-gray-600">
      //           Awards, writings, and lectures section is under development.
      //           Content will be added soon.
      //         </p>
      //       </div>
      //     </div>
      //   );

      case "operating-conditions":
        return <OperatingConditions />;

      case "resume":
        return <Resume />;

      default:
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  {tabs.find((tab) => tab.id === activeTab)?.label}
                </h2>
                <div className="flex space-x-3">
                  <Button variant="outline" size="sm">
                    編集
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleSave}>
                    保存
                  </Button>
                </div>
              </div>
              <p className="text-gray-600">
                このセクションは開発中です。コンテンツは近日追加予定です。
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <Layout>
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {headerBasicInfo &&
            (headerBasicInfo.firstName?.trim() ||
              headerBasicInfo.lastName?.trim() ||
              headerBasicInfo.displayName?.trim())
              ? "プロフィール設定"
              : "プロフィール作成"}
          </h1>
          <p className="text-gray-600 mt-2">
            {headerBasicInfo &&
            (headerBasicInfo.firstName?.trim() ||
              headerBasicInfo.lastName?.trim() ||
              headerBasicInfo.displayName?.trim())
              ? "アカウント情報と設定を管理"
              : "プロフィールを設定して開始"}
          </p>
        </div>

        {/* Vertical Tabs Layout */}
        <div className="flex gap-8">
          {/* Left Sidebar - Vertical Tabs */}
          <div className="w-64 flex-shrink-0">
            <nav className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => requestTabChange(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left rounded-lg font-medium text-sm transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-green-50 text-green-700 border-l-4 border-l-green-500 shadow-sm"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-l-4 border-l-transparent"
                  }`}
                >
                  {tab.icon}
                  <span className="whitespace-nowrap">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Right Content Area */}
          <div className="flex-1">{renderTabContent()}</div>
          <ConfirmModal
            isOpen={confirmOpen}
            message="保存されていない変更があります。このセクションを離れてもよろしいですか？"
            onCancel={() => {
              setConfirmOpen(false);
            }}
            onConfirm={() => {
              setConfirmOpen(false);
              if (pendingTabRef.current) {
                // Reset the editing flag when leaving
                isEditingRef.current = false;
                setActiveTab(pendingTabRef.current);
                pendingTabRef.current = null;
              }
            }}
          />
        </div>
      </div>

      {/* Speed Dial Navigation */}
      <SpeedDial />
    </Layout>
  );
};

export default Profile;
