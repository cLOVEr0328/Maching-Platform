import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../auth/authSlice";
import basicInfoReducer from "../profile/basicSlice";
import experienceReducer from "../profile/experienceSlice";
import educationReducer from "../profile/educationSlice";
import toolLanguageReducer from "../profile/toolLanguageSlice";
import operatingConditionsReducer from "../profile/operatingConditionsSlice";
import resumeReducer from "../profile/resumeSlice";
import serviceReducer from "../services/serviceSlice";
import axios from "axios";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    basicInfo: basicInfoReducer,
    experience: experienceReducer,
    education: educationReducer,
    toolLanguage: toolLanguageReducer,
    operatingConditions: operatingConditionsReducer,
    resume: resumeReducer,
    services: serviceReducer,
  },
});

// Axios interceptor to handle token expiration
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - logout user
      store.dispatch({ type: "auth/logout" });

      // Redirect to login page if not already there
      if (
        window.location.pathname !== "/login" &&
        window.location.pathname !== "/register"
      ) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// types for hooks
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
