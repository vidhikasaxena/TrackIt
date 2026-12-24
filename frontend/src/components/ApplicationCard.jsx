import { PenSquareIcon, Trash2Icon } from "lucide-react";
import { Link } from "react-router";
import toast from "react-hot-toast";

import api from "../lib/axios.js";
import { formatDate } from "../lib/utils.js";

const ApplicationCard = ({ application, setApplications }) => {

    const handleDelete = async () => {

        if (!window.confirm("Are you sure you want to delete this application?")) {
            return;
        }

        try {
            await api.delete(`/applications/${application._id}`);

            setApplications((prev) =>
                prev.filter((app) => app._id !== application._id)
            );

            toast.success("Application deleted successfully");

        } catch (error) {
            console.log("Error deleting application", error);
            toast.error("Failed to delete application");
        }
    };

    return (
        <div className="card bg-base-100 hover:shadow-lg transition-all duration-200 border-t-4 border-solid border-[#00FF9D]">

            <div className="card-body">

                <h3 className="card-title">
                    {application.company}
                </h3>

                <p className="text-base-content/70">
                    {application.role}
                </p>

                <p className="text-sm text-base-content/60">
                    {application.location || "Location not specified"}
                </p>
                <p className="text-sm">
                    {application.jobLink ? (
                        <a
                            href={application.jobLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="link link-primary"
                        >
                            View Job Posting 
                        </a>
                    ) : (
                            "Job Link not specified"
                    )}
                </p>

                <div className="flex gap-2 flex-wrap">
                    <span className="badge badge-outline">
                        {application.jobType}
                    </span>

                    <span className="badge badge-primary">
                        {application.status}
                    </span>
                </div>
                
                    {application.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                            {application.tags.map((tag) => (
                                <span key={tag} className="badge badge-outline">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                <div className="card-actions justify-between items-center mt-4">

                    <span className="text-sm text-base-content/60">
                        Added: {formatDate(application.createdAt)}
                    </span>

                    <div className="flex gap-2">

                        <Link
                            to={`/application/${application._id}`}
                            className="btn btn-ghost btn-xs"
                        >
                            <PenSquareIcon className="size-4" />
                            View
                        </Link>

                        <button
                            onClick={handleDelete}
                            className="btn btn-ghost btn-xs text-error"
                        >
                            <Trash2Icon className="size-4" />
                        </button>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicationCard;