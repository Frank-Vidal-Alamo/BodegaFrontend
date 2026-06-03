import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AuthProvider } from "./context/AuthContext";
import { CashProvider } from "./context/CashContext";
import { AppProvider } from "./context/AppContext";

export default function App() {
  return (
    <AuthProvider>
      <CashProvider>
        <AppProvider>
          <RouterProvider router={router} />
        </AppProvider>
      </CashProvider>
    </AuthProvider>
  );
}
