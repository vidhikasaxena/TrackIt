
import {
    PlusIcon,
    LayoutDashboard,
    BriefcaseBusiness,
    LogOut
} from "lucide-react";

import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext.jsx";

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            toast.success("Logged out successfully");
            navigate("/login");
        } catch (error) {
            console.error("Logout error:", error);
            toast.error("Logout failed");
        }
    };

    return (
        <header className="bg-base-300 border-b border-base-content/10">

            <div className="mx-auto max-w-[1450px] px-8 py-4">

                <div className="flex items-center justify-between gap-3">

                    <Link
                        to="/"
                        className="text-3xl font-bold text-primary font-mono tracking-tight"
                    >
                        TrackIT
                    </Link>

                    <div className="flex items-center gap-2">

                        <Link to="/" className="btn btn-ghost btn-sm">
                            <LayoutDashboard className="size-5" />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>

                        <Link to="/applications" className="btn btn-ghost btn-sm">
                            <BriefcaseBusiness className="size-5" />
                            <span className="hidden sm:inline">Applications</span>
                        </Link>

                        <Link to="/create" className="btn btn-primary btn-sm">
                            <PlusIcon className="size-5" />
                            <span>New Application</span>
                        </Link>

                        <div className="flex items-center gap-2 ml-2">

                            {user?.picture && (
                                <img
                                    src={user.picture}
                                    alt="Profile"
                                    className="w-9 h-9 rounded-full"
                                />
                            )}

                            <span className="hidden lg:inline text-sm">
                                {user?.name}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="btn btn-ghost btn-sm"
                                title="Logout"
                            >
                                <LogOut className="size-5" />
                            </button>

                        </div>

                    </div>

                </div>

            </div>

        </header>
    );
};

export default Navbar;
