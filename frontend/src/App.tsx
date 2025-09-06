import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectIsAuthenticated, selectToken } from "./api/auth/authSlice";
import { getBasicInfo } from "./api/profile/basicSlice";
import { AppDispatch } from "./api/store/store";
import Home from "./app/home/Home";
import Login from "./app/auth/Login";
import Register from "./app/auth/Register";
import Profile from "./app/profile/Profile";
import CreateService from "./app/services/create-service/CreateService";
import ViewServices from "./app/services/view-services/ViewServices";
import DetailService from "./app/services/detail-service/DetailService";
import BuyService from "./app/services/buy-service/BuyService";
import InactiveServices from "./app/services/inactive-services/InactiveServices";

// Component to initialize authentication and fetch profile data on app startup
const AuthInitializer = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const token = useSelector(selectToken);

  useEffect(() => {
    // If there's a token but basic info hasn't been fetched yet, fetch it
    if (token && isAuthenticated) {
      dispatch(getBasicInfo()).catch((error) => {
        console.warn("Failed to fetch basic info on app startup:", error);
      });
    }
  }, [dispatch, token, isAuthenticated]);

  return null; // This component doesn't render anything
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthInitializer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/create-service" element={<CreateService />} />
        <Route path="/view-services" element={<ViewServices />} />
        <Route path="/service/:serviceId" element={<DetailService />} />
        <Route path="/service/:serviceId/buy" element={<BuyService />} />
        <Route path="/services/inactive" element={<InactiveServices />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
