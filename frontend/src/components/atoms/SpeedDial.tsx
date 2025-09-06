import React, { useState } from "react";
import {
  SpeedDial as MUISpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
} from "@mui/material";
import { Home, Business, Person, Logout, Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectUser } from "../../api/auth/authSlice";
import { AppDispatch } from "../../api/store/store";
import ConfirmModal from "../molecules/modal/ConfirmModal";

interface SpeedDialProps {
  isVisible?: boolean;
}

const SpeedDial: React.FC<SpeedDialProps> = ({ isVisible = true }) => {
  const [open, setOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const navigate = useNavigate();

  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector(selectUser);

  const doLogout = () => {
    dispatch(logout());
    setShowLogoutConfirm(false);
    navigate("/", { replace: true });
  };

  const actions = [
    { icon: <Home />, name: "ホーム", action: () => navigate("/") },
    {
      icon: <Business />,
      name: "サービス作成",
      action: () => navigate("/create-service"),
    },
    {
      icon: <Search />,
      name: "サービス一覧",
      action: () => navigate("/view-services"),
    },
    // Draft services (freelancer only)
    ...(user?.role === "freelancer"
      ? [
          {
            icon: <Search />,
            name: "下書きサービス",
            action: () => navigate("/services/inactive"),
          },
        ]
      : []),
    {
      icon: <Person />,
      name: "プロフィール",
      action: () => navigate("/profile"),
    },
    {
      icon: <Logout />,
      name: "ログアウト",
      action: () => setShowLogoutConfirm(true),
    },
  ];

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  if (!isVisible) return null;

  return (
    <>
      <ConfirmModal
        isOpen={showLogoutConfirm}
        title="ログアウトの確認"
        message="本当にログアウトしますか？"
        confirmText="ログアウト"
        cancelText="キャンセル"
        onConfirm={doLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
      <MUISpeedDial
        ariaLabel="Navigation Speed Dial"
        sx={{
          position: "fixed",
          bottom: 16,
          right: 16,
          zIndex: 1000,
        }}
        icon={<SpeedDialIcon />}
        onClose={handleClose}
        onOpen={handleOpen}
        open={open}
      >
        {actions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={() => {
              action.action();
              handleClose();
            }}
          />
        ))}
      </MUISpeedDial>
    </>
  );
};

export default SpeedDial;
