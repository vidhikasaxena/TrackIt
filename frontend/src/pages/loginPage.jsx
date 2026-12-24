
import { useState } from "react";
import { Navigate } from "react-router";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext.jsx";

const LoginPage = () => {
    const { user, loading, login } = useAuth();
    const [loggingIn, setLoggingIn] = useState(false);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Checking login...
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleGoogleSuccess = async (response) => {
        try {
            setLoggingIn(true);

            await login(response.credential);

            toast.success("Welcome to TrackIT!");

        } catch (error) {
            console.error("Google login error:", error);
            toast.error(
                error.response?.data?.message || "Google login failed"
            );
        } finally {
            setLoggingIn(false);
        }
    };

    return (
        <div className="min-h-screen bg-base-200 flex items-center justify-center p-4">

            <div className="card bg-base-100 shadow-xl w-full max-w-md">
                <div className="card-body items-center text-center">

                    <h1 className="text-4xl font-bold text-primary">
                        TrackIT
                    </h1>

                    <p className="text-base-content/60 mt-2">
                        Your personal internship and job application tracker.
                    </p>

                    <div className="divider"></div>

                    <h2 className="text-xl font-semibold">
                        Welcome!
                    </h2>

                    <p className="text-sm text-base-content/60 mb-4">
                        Sign in with your Google account to continue.
                    </p>

                    {loggingIn ? (
                        <span className="loading loading-spinner loading-md"></span>
                    ) : (
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={() => {
                                toast.error("Google sign-in was unsuccessful");
                            }}
                        />
                    )}

                </div>
            </div>

        </div>
    );
};

export default LoginPage;
