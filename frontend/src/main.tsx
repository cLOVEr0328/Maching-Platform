import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import App from "./App.tsx";
import { store } from "./api/store/store.ts";

import "./index.css";

// Create a theme instance
const theme = createTheme({
  palette: {
    primary: {
      main: '#10b981', // Green color to match your app theme
    },
    secondary: {
      main: '#059669',
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
      </ThemeProvider>
    </Provider>
  </StrictMode>
);
