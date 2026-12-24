import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeftIcon } from "lucide-react";
import toast from "react-hot-toast";

import api from "../lib/axios.js";
import Navbar from "../components/Navbar.jsx";

const CreateApplication = () => {

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [jobDescription, setJobDescription] = useState("");
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeMatchLoading, setResumeMatchLoading] = useState(false);
    const [resumeMatch, setResumeMatch] = useState(null);

    const [formData, setFormData] = useState({
        company: "",
        role: "",
        location: "",
        jobType: "Internship",
        status: "Interested",
        appliedDate: "",
        deadline: "",
        jobLink: "",
        notes: "",
        tags: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleAIAutofill = async () => {

        if (!jobDescription.trim()) {
            toast.error("Please paste a job description first");
            return;
        }

        setAiLoading(true);

        try {
            const response = await api.post("/ai/parse-jd", {
                jobDescription: jobDescription
            });

            const data = response.data.data;

            setFormData((prev) => ({
                ...prev,
                company: data.company || prev.company,
                role: data.role || prev.role,
                location: data.location || prev.location,
                jobType: data.jobType || prev.jobType,
                jobLink: data.jobLink || prev.jobLink,
                deadline: data.deadline
                    ? data.deadline.slice(0, 10)
                    : prev.deadline,
                tags: Array.isArray(data.tags)
                    ? data.tags.join(", ")
                    : prev.tags
            }));

            toast.success("Application details autofilled!");

        } catch (error) {
            console.log("AI Autofill error:", error);

            if (error.response?.status === 429) {
                toast.error("Too many AI requests. Please try again later.");
            } else if (error.response?.status === 401) {
                toast.error("Please login again.");
            } else {
                toast.error(
                    error.response?.data?.message || "AI Autofill failed"
                );
            }

        } finally {
            setAiLoading(false);
        }
    };

    const handleResumeMatch = async () => {

        if (!jobDescription.trim()) {
            toast.error("Please enter a job description first");
            return;
        }

        if (!resumeFile) {
            toast.error("Please upload your resume PDF");
            return;
        }

        setResumeMatchLoading(true);
        setResumeMatch(null);

        try {
            const data = new FormData();

            data.append("resume", resumeFile);
            data.append("jobDescription", jobDescription);

            const response = await api.post("/ai/resume-match", data);

            setResumeMatch(response.data.data);

            toast.success("Resume analysis completed!");

        } catch (error) {
            console.log("Resume matching error:", error);

            if (error.response?.status === 429) {
                toast.error("Too many requests. Please try again later.");
            } else {
                toast.error(
                    error.response?.data?.message || "Resume analysis failed"
                );
            }

        } finally {
            setResumeMatchLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.company.trim() || !formData.role.trim()) {
            toast.error("Company and Role are required");
            return;
        }

        setLoading(true);

        try {
            const data = {
                ...formData,
                company: formData.company.trim(),
                role: formData.role.trim(),
                appliedDate: formData.appliedDate || null,
                deadline: formData.deadline || null,
                tags: formData.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter((tag) => tag !== "")
            };

            await api.post("/applications", data);

            toast.success("Application created successfully");
            navigate("/");

        } catch (error) {
            console.log("Error creating application", error);

            if (error.response?.status === 429) {
                toast.error("Too many requests. Please try again later.");
            } else {
                toast.error("Failed to create application");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-base-200">

            <Navbar />

            <div className="container mx-auto px-4 py-8">

                <Link to="/" className="btn btn-ghost mb-6">
                    <ArrowLeftIcon className="size-5" />
                    Back to Dashboard
                </Link>

                <div className="max-w-2xl mx-auto card bg-base-100 shadow">
                    <div className="card-body">

                        <h2 className="card-title text-2xl mb-4">
                            Create New Application
                        </h2>

                        <div className="form-control mb-6">

                            <label className="label">
                                <span className="label-text font-semibold">
                                    Job Description
                                </span>
                            </label>

                            <textarea
                                className="textarea textarea-bordered"
                                placeholder="Paste the complete job description here..."
                                rows="6"
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                            />

                            <button
                                type="button"
                                className="btn btn-secondary mt-3"
                                onClick={handleAIAutofill}
                                disabled={aiLoading || !jobDescription.trim()}
                            >
                                {aiLoading ? (
                                    <>
                                        <span className="loading loading-spinner loading-sm"></span>
                                        Analyzing...
                                    </>
                                ) : (
                                    "✨ AI Autofill"
                                )}
                            </button>

                            <label className="label">
                                <span className="label-text-alt">
                                    Let AI extract application details from the job description.
                                </span>
                            </label>

                        </div>

                        <div className="divider">Resume Matching</div>

                            <div className="form-control">

                                <label className="label">
                                    <span className="label-text font-semibold">
                                        Upload Resume (PDF)
                                    </span>
                                </label>

                                <input
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    className="file-input file-input-bordered w-full"
                                    onChange={(e) => {
                                        setResumeFile(e.target.files[0] || null);
                                        setResumeMatch(null);
                                    }}
                                />

                                {resumeFile && (
                                    <p className="text-sm text-base-content/60 mt-2">
                                        Selected: {resumeFile.name}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className="btn btn-accent mt-3"
                                    onClick={handleResumeMatch}
                                    disabled={resumeMatchLoading || !resumeFile || !jobDescription.trim()}
                                >
                                    {resumeMatchLoading ? (
                                        <>
                                            <span className="loading loading-spinner loading-sm"></span>
                                            Analyzing Resume...
                                        </>
                                    ) : (
                                        "Check Resume Match"
                                    )}
                                </button>

                            </div>

                            {resumeMatch && (
                                <div className="card bg-base-200 mt-5">

                                    <div className="card-body">

                                        <h3 className="card-title">
                                            Resume Match Result
                                        </h3>

                                        <div className="text-center my-3">

                                            <div className="text-5xl font-bold text-primary">
                                                {resumeMatch.matchScore}%
                                            </div>

                                            <p className="text-sm text-base-content/60 mt-2">
                                                Estimated Resume Match Score
                                            </p>

                                        </div>

                                        <progress
                                            className="progress progress-primary w-full"
                                            value={resumeMatch.matchScore}
                                            max="100"
                                        />

                                        <div>
                                            <h4 className="font-semibold text-success mb-2">
                                                Matched Skills
                                            </h4>

                                            <div className="flex flex-wrap gap-2">
                                                {resumeMatch.matchedSkills.map((skill, index) => (
                                                    <span key={index} className="badge badge-success badge-outline">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-3">
                                            <h4 className="font-semibold text-error mb-2">
                                                Missing Skills
                                            </h4>

                                            <div className="flex flex-wrap gap-2">
                                                {resumeMatch.missingSkills.map((skill, index) => (
                                                    <span key={index} className="badge badge-error badge-outline">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-3">
                                            <h4 className="font-semibold mb-2">
                                                Improvement Suggestions
                                            </h4>

                                            <ul className="list-disc list-inside space-y-2">
                                                {resumeMatch.suggestions.map((suggestion, index) => (
                                                    <li key={index} className="text-sm">
                                                        {suggestion}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                        <div className="mt-3">
                                            <h4 className="font-semibold mb-2">
                                                Overall Analysis
                                            </h4>

                                            <p className="text-sm">
                                                {resumeMatch.summary}
                                            </p>
                                        </div>

                                    </div>
                                </div>
                            )}

                        <form onSubmit={handleSubmit}>

                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Company *</span>
                                </label>

                                <input
                                    type="text"
                                    name="company"
                                    placeholder="e.g. Google"
                                    className="input input-bordered"
                                    value={formData.company}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Role *</span>
                                </label>

                                <input
                                    type="text"
                                    name="role"
                                    placeholder="e.g. Software Engineer Intern"
                                    className="input input-bordered"
                                    value={formData.role}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Location</span>
                                </label>

                                <input
                                    type="text"
                                    name="location"
                                    placeholder="e.g. Bengaluru / Remote"
                                    className="input input-bordered"
                                    value={formData.location}
                                    onChange={handleChange}
                                />
                            </div>


                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Job Type</span>
                                </label>

                                <select
                                    name="jobType"
                                    className="select select-bordered"
                                    value={formData.jobType}
                                    onChange={handleChange}
                                >
                                    <option value="Internship">Internship</option>
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                </select>
                            </div>

                         
                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Application Status</span>
                                </label>

                                <select
                                    name="status"
                                    className="select select-bordered"
                                    value={formData.status}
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
                                <label className="label">
                                    <span className="label-text">Applied Date</span>
                                </label>

                                <input
                                    type="date"
                                    name="appliedDate"
                                    className="input input-bordered"
                                    value={formData.appliedDate}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Application Deadline</span>
                                </label>

                                <input
                                    type="date"
                                    name="deadline"
                                    className="input input-bordered"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                />
                            </div>

                            
                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Job Link</span>
                                </label>

                                <input
                                    type="url"
                                    name="jobLink"
                                    placeholder=""
                                    className="input input-bordered"
                                    value={formData.jobLink}
                                    onChange={handleChange}
                                />
                            </div>
                            <div className="form-control mb-4">
                            <label className="label">
                                <span className="label-text">Tags</span>
                            </label>

                            <input
                                type="text"
                                name="tags"
                                placeholder="Remote, Dream Company, Urgent"
                                className="input input-bordered"
                                value={formData.tags}
                                onChange={handleChange}
                            />

                            <label className="label">
                                <span className="label-text-alt">
                                    Separate multiple tags using commas.
                                </span>
                            </label>
                        </div>
                        
                            <div className="form-control mb-4">
                                <label className="label">
                                    <span className="label-text">Notes</span>
                                </label>

                                <textarea
                                    name="notes"
                                    placeholder="Add interview details, contacts, reminders..."
                                    className="textarea textarea-bordered"
                                    rows="4"
                                    value={formData.notes}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="card-actions justify-end">
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={loading}
                                >
                                    {loading ? "Creating..." : "Create Application"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateApplication;