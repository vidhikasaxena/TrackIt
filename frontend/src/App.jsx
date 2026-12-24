
import { Routes, Route, Navigate } from "react-router";

import ApplicationDetailPage from "./pages/ApplicationDetailPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import CreateApplication from "./pages/CreateApplication.jsx";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/loginPage.jsx";

import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
    return (
        <div data-theme="forest">

            <Routes>

                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <HomePage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/create"
                    element={
                        <ProtectedRoute>
                            <CreateApplication />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/applications"
                    element={
                        <ProtectedRoute>
                            <ApplicationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/application/:id"
                    element={
                        <ProtectedRoute>
                            <ApplicationDetailPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </div>
    );
};

export default App;
