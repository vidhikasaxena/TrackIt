import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {ArrowLeftIcon,Trash2Icon,LoaderIcon} from "lucide-react";

import toast from "react-hot-toast";

import api from "../lib/axios.js";
import Navbar from "../components/Navbar.jsx";
import { formatDate } from "../lib/utils.js";

const ApplicationDetailPage = () => {

    const { id } = useParams();
    const navigate = useNavigate();

    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {

        const fetchApplication = async () => {
            try {
                const res = await api.get(`/applications/${id}`);
                setApplication(res.data);

            } catch (error) {
                console.log("Error fetching application", error);
                toast.error("Failed to fetch application");

            } finally {
                setLoading(false);
            }
        };

        fetchApplication();

    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setApplication((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {

        if (!application.company.trim() || !application.role.trim()) {
            toast.error("Company and Role are required");
            return;
        }

        setSaving(true);

        try {
            const data = {
                ...application,
                appliedDate: application.appliedDate || null,
                deadline: application.deadline || null
            };

            await api.put(`/applications/${id}`, data);

            toast.success("Application updated successfully");
            navigate("/");

        } catch (error) {
            console.log("Error updating application", error);
            toast.error("Failed to update application");

        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {

        if (!window.confirm("Are you sure you want to delete this application?")) {
            return;
        }

        try {
            await api.delete(`/applications/${id}`);

            toast.success("Application deleted successfully");
            navigate("/");

        } catch (error) {
            console.log("Error deleting application", error);
            toast.error("Failed to delete application");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <LoaderIcon className="animate-spin size-10" />
            </div>
        );
    }

    if (!application) {
        return (
            <div className="min-h-screen bg-base-200">
                <Navbar />
                <div className="text-center py-20">
                    <h2 className="text-2xl font-bold">
                        Application not found
                    </h2>
                    <Link to="/" className="btn btn-primary mt-4">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-base-200">

            <Navbar />

            <div className="container mx-auto px-4 py-8">

                <div className="max-w-2xl mx-auto">

                    <div className="flex justify-between items-center mb-6">

                        <Link to="/" className="btn btn-ghost">
                            <ArrowLeftIcon className="size-5" />
                            Back to Dashboard
                        </Link>

                        <button
                            onClick={handleDelete}
                            className="btn btn-error btn-outline"
                        >
                            <Trash2Icon className="size-5" />
                            Delete
                        </button>

                    </div>

                    <div className="card bg-base-100 shadow">
                        <div className="card-body">

                            <h2 className="card-title text-2xl mb-4">
                                Edit Application
                            </h2>

                            
                            <div className="form-control mb-4">
                                <label className="label">Company</label>
                                <input
                                    type="text"
                                    name="company"
                                    className="input input-bordered"
                                    value={application.company || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">Role</label>
                                <input
                                    type="text"
                                    name="role"
                                    className="input input-bordered"
                                    value={application.role || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    className="input input-bordered"
                                    value={application.location || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">Job Type</label>
                                <select
                                    name="jobType"
                                    className="select select-bordered"
                                    value={application.jobType || "Internship"}
                                    onChange={handleChange}
                                >
                                    <option value="Internship">Internship</option>
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                </select>
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">Status</label>
                                <select
                                    name="status"
                                    className="select select-bordered"
                                    value={application.status || "Interested"}
                                    onChange={handleChange}
                                >
                                    <option value="Interested">Interested</option>
                                    <option value="Applied">Applied</option>
                                    <option value="Assessment">Assessment</option>
                                    <option value="Interview">Interview</option>
                                    <option value="Selected">Selected</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>

                            <div className="form-control mb-4">
                                <label className="label">Applied Date</label>
                                <input
                                    type="date"
                                    name="appliedDate"
                                    className="input input-bordered"
                                    value={application.appliedDate ? new Date(application.appliedDate).toISOString().slice(0, 10) : ""}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">Deadline</label>
                                <input
                                    type="date"
                                    name="deadline"
                                    className="input input-bordered"
                                    value={application.deadline ? new Date(application.deadline).toISOString().slice(0, 10) : ""}
                                    onChange={handleChange}
                                />
                            </div>

                           
                            <div className="form-control mb-4">
                                <label className="label">Job Link</label>
                                <input
                                    type="url"
                                    name="jobLink"
                                    className="input input-bordered"
                                    value={application.jobLink || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-control mb-4">
                                <label className="label">Tags</label>

                                <input
                                    type="text"
                                    className="input input-bordered"
                                    placeholder="Remote, Dream Company, Urgent"
                                    value={application.tags?.join(", ") || ""}
                                    onChange={(e) =>
                                        setApplication((prev) => ({
                                            ...prev,
                                            tags: e.target.value
                                                .split(",")
                                                .map((tag) => tag.trim())
                                                .filter((tag) => tag !== "")
                                        }))
                                    }
                                />

                                <label className="label">
                                    <span className="label-text-alt">
                                        Separate multiple tags using commas.
                                    </span>
                                </label>
                            </div>

                             
                            <div className="form-control mb-4">
                                <label className="label">Notes</label>
                                <textarea
                                    name="notes"
                                    className="textarea textarea-bordered"
                                    rows="4"
                                    value={application.notes || ""}
                                    onChange={handleChange}
                                />
                            </div>

                            <p className="text-sm text-base-content/60 mb-3">
                                Created: {formatDate(application.createdAt)}
                            </p>

                            <div className="card-actions justify-end">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="btn btn-primary"
                                >
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicationDetailPage;