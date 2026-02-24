import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/core/auth/AuthProvider";
import { Toast } from "@/shared/components/ui";
import { ErrorBoundary } from "@/shared/components/feedback";
import { AppRouter } from "@/router";

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Toast />
          <AppRouter />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
