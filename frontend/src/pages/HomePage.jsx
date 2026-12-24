import { useEffect, useState } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar.jsx";
import ApplicationCard from "../components/ApplicationCard.jsx";
import ApplicationNotFound from "../components/ApplicationNotFound.jsx";
import RateLimitedUI from "../components/RateLimitedUI.jsx";

import api from "../lib/axios.js";
import { formatDate } from "../lib/utils.js";

const HomePage = () => {

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isRateLimited, setIsRateLimited] = useState(false);

    useEffect(() => {

        const fetchApplications = async () => {
            try {
                const response = await api.get("/applications");

                setApplications(response.data);
                setIsRateLimited(false);

            } catch (error) {
                console.log("Error fetching applications", error);

                if (error.response?.status === 429) {
                    setIsRateLimited(true);
                } else {
                    toast.error("Could not load dashboard");
                }

            } finally {
                setLoading(false);
            }
        };

        fetchApplications();

    }, []);

    const total = applications.length;

    const interested = applications.filter(
        (app) => app.status === "Interested"
    ).length;

    const applied = applications.filter(
        (app) => app.status === "Applied"
    ).length;

    const assessment = applications.filter(
        (app) => app.status === "Assessment"
    ).length;

    const interviews = applications.filter(
        (app) => app.status === "Interview"
    ).length;

    const selected = applications.filter(
        (app) => app.status === "Selected"
    ).length;

    const rejected = applications.filter(
        (app) => app.status === "Rejected"
    ).length;

    const pending = interested + applied + assessment;

    const successRate = total > 0
        ? Math.round((selected / total) * 100)
        : 0;

    const recentApplications = [...applications]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingDeadlines = applications
        .filter((app) => {
            if (!app.deadline) return false;

            const deadline = new Date(app.deadline);
            deadline.setHours(0, 0, 0, 0);

            return (
                deadline >= today &&
                app.status !== "Selected" &&
                app.status !== "Rejected"
            );
        })
        .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        .slice(0, 3);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-base-200">

            <Navbar />

            {isRateLimited ? (
                <RateLimitedUI />
            ) : (
                <div className="max-w-6xl mx-auto p-4 py-8">

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">

                        <div>
                            <h1 className="text-3xl font-bold">
                                Welcome to TrackIT!
                            </h1>

                            <p className="text-base-content/60 mt-2">
                                Your job search, all in one place.
                            </p>
                        </div>

                        <Link to="/create" className="btn btn-primary">
                            + Add Application
                        </Link>

                    </div>

                    {applications.length === 0 ? (
                        <ApplicationNotFound />
                    ) : (
                        <>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">

                                <div className="stat bg-base-100 shadow rounded-box">
                                    <div className="stat-title">Total Applications</div>
                                    <div className="stat-value">{total}</div>
                                </div>

                                <div className="stat bg-base-100 shadow rounded-box">
                                    <div className="stat-title">Applied</div>
                                    <div className="stat-value text-primary">{applied}</div>
                                </div>

                                <div className="stat bg-base-100 shadow rounded-box">
                                    <div className="stat-title">Interviews</div>
                                    <div className="stat-value text-secondary">{interviews}</div>
                                </div>

                                <div className="stat bg-base-100 shadow rounded-box">
                                    <div className="stat-title">Selected</div>
                                    <div className="stat-value text-success">{selected}</div>
                                </div>

                            </div>

                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">

                                <div className="card bg-base-100 shadow">
                                    <div className="card-body">
                                        <p className="text-base-content/60">
                                            Pending Applications
                                        </p>
                                        <h2 className="text-3xl font-bold">
                                            {pending}
                                        </h2>
                                        
                                    </div>
                                </div>

                                <div className="card bg-base-100 shadow">
                                    <div className="card-body">
                                        <p className="text-base-content/60">
                                            Rejected
                                        </p>
                                        <h2 className="text-3xl font-bold text-error">
                                            {rejected}
                                        </h2>
                                    </div>
                                </div>

                                <div className="card bg-base-100 shadow">
                                    <div className="card-body">
                                        <p className="text-base-content/60">
                                            Selection Rate
                                        </p>
                                        <h2 className="text-3xl font-bold text-success">
                                            {successRate}%
                                        </h2>
                                        
                                    </div>
                                </div>

                            </div>

                           
                            <div className="card bg-base-100 shadow mb-10">
                                <div className="card-body">

                                    <h2 className="card-title mb-3">
                                        Application Status Overview
                                    </h2>

                                    {[
                                        { name: "Interested", count: interested },
                                        { name: "Applied", count: applied },
                                        { name: "Assessment", count: assessment },
                                        { name: "Interview", count: interviews },
                                        { name: "Selected", count: selected },
                                        { name: "Rejected", count: rejected }
                                    ].map((item) => (
                                        <div key={item.name} className="mb-3">

                                            <div className="flex justify-between text-sm mb-1">
                                                <span>{item.name}</span>
                                                <span>{item.count}</span>
                                            </div>

                                            <progress
                                                className="progress progress-primary w-full"
                                                value={item.count}
                                                max={total}
                                            />

                                        </div>
                                    ))}

                                </div>
                            </div>

                            
                            <div className="card bg-base-100 shadow mb-10">
                                <div className="card-body">

                                    <h2 className="card-title">
                                        Upcoming Deadlines
                                    </h2>

                                    {upcomingDeadlines.length === 0 ? (
                                        <p className="text-base-content/60">
                                            No upcoming deadlines.
                                        </p>
                                    ) : (
                                        upcomingDeadlines.map((app) => (
                                            <div
                                                key={app._id}
                                                className="flex justify-between items-center border-b border-base-300 py-3 gap-3"
                                            >
                                                <div>
                                                    <p className="font-semibold">
                                                        {app.company}
                                                    </p>

                                                    <p className="text-sm text-base-content/60">
                                                        {app.role}
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-sm font-medium">
                                                        {formatDate(app.deadline)}
                                                    </p>

                                                    <Link
                                                        to={`/application/${app._id}`}
                                                        className="link link-primary text-sm"
                                                    >
                                                        View
                                                    </Link>
                                                </div>
                                            </div>
                                        ))
                                    )}

                                </div>
                            </div>

                            
                            <div className="flex justify-between items-center mb-5">

                                <h2 className="text-2xl font-bold">
                                    Recent Applications
                                </h2>

                                <Link to="/applications" className="link link-primary">
                                    View All
                                </Link>

                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                {recentApplications.map((app) => (
                                    <ApplicationCard
                                        key={app._id}
                                        application={app}
                                        setApplications={setApplications}
                                    />
                                ))}
                            </div>

                        </>
                    )}

                </div>
            )}

        </div>
    );
};

export default HomePage;