import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar.jsx";
import ApplicationCard from "../components/ApplicationCard.jsx";
import ApplicationNotFound from "../components/ApplicationNotFound.jsx";
import api from "../lib/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const ApplicationsPage = () => {

    const { user } = useAuth();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [jobTypeFilter, setJobTypeFilter] = useState("All");
    const [fetchError, setFetchError] = useState(false);
    const [tagFilter, setTagFilter] = useState("All");

    

    const [savedFilters, setSavedFilters] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem(`trackit-saved-filters_${user.id}`)
            ) || [];
        } catch {
            return [];
        }
    });

    const [selectedSavedFilter, setSelectedSavedFilter] = useState("");
    
    useEffect(() => {
        localStorage.setItem(`trackit-saved-filters_${user.id}`, JSON.stringify(savedFilters));
    }, [savedFilters]);

    useEffect(() => {

        const fetchApplications = async () => {
    try {
        const response = await api.get("/applications");

        setApplications(response.data);
        setFetchError(false);

    } catch (error) {
        console.log("Error fetching applications", error);

        setFetchError(true);

        toast.error("Could not load applications", {
            id: "load-applications-error"
        });

    } finally {
        setLoading(false);
    }
};

        fetchApplications();

    }, []);

    const handleSaveFilter = () => {
        const name = window.prompt("Enter a name for this filter:");

        if (!name || !name.trim()) {
            return;
        }

        const newFilter = {
            id: Date.now().toString(),
            name: name.trim(),
            search,
            statusFilter,
            jobTypeFilter,
            tagFilter
        };

        setSavedFilters((prev) => [
            ...prev,
            newFilter
        ]);

        setSelectedSavedFilter(newFilter.id);

        toast.success("Filter saved successfully");
    };

    const handleApplySavedFilter = (id) => {
        setSelectedSavedFilter(id);

        const filter = savedFilters.find(
            (item) => item.id === id
        );

        if (!filter) return;

        setSearch(filter.search);
        setStatusFilter(filter.statusFilter);
        setJobTypeFilter(filter.jobTypeFilter);
        setTagFilter(filter.tagFilter);
    };

    const availableTags = [
        ...new Set(
            applications.flatMap((app) => app.tags || [])
        )
    ].sort();

    const filteredApplications = applications.filter((app) => {

        const matchesSearch =
            app.company.toLowerCase().includes(search.toLowerCase()) ||
            app.role.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" || app.status === statusFilter;

        const matchesJobType =
            jobTypeFilter === "All" || app.jobType === jobTypeFilter;

        const matchesTag =
        tagFilter === "All" || app.tags?.includes(tagFilter);


        return matchesSearch && matchesStatus && matchesJobType && matchesTag;
    });

    return (
        <div className="min-h-screen bg-base-200">

            <Navbar />

            <div className="max-w-6xl mx-auto p-4 py-8">

                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold">
                            All Applications
                        </h1>

                        <p className="text-base-content/60 mt-2">
                            Manage and track all your job applications.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                    <label className="input input-bordered flex items-center gap-2">
                        <SearchIcon className="size-5 opacity-60" />

                        <input
                            type="text"
                            placeholder="Search company or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </label>

                    <select
                        className="select select-bordered"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="Interested">Interested</option>
                        <option value="Applied">Applied</option>
                        <option value="Assessment">Assessment</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                    </select>

                    <select
                        className="select select-bordered"
                        value={jobTypeFilter}
                        onChange={(e) => setJobTypeFilter(e.target.value)}
                    >
                        <option value="All">All Job Types</option>
                        <option value="Internship">Internship</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                    </select>

                </div>

                <div className="flex flex-col md:flex-row gap-3 mb-8">

                    <select
                        className="select select-bordered flex-1"
                        value={tagFilter}
                        onChange={(e) => setTagFilter(e.target.value)}
                    >
                        <option value="All">All Tags</option>

                        {availableTags.map((tag) => (
                            <option key={tag} value={tag}>
                                {tag}
                            </option>
                        ))}
                    </select>

                    <select
                        className="select select-bordered flex-1"
                        value={selectedSavedFilter}
                        onChange={(e) => handleApplySavedFilter(e.target.value)}
                    >
                        <option value="">Choose Saved Filter</option>

                        {savedFilters.map((filter) => (
                            <option key={filter.id} value={filter.id}>
                                {filter.name}
                            </option>
                        ))}
                    </select>

                    <button
                        className="btn btn-primary"
                        onClick={handleSaveFilter}
                    >
                        Save Current Filter
                    </button>

                </div>

                <div className="mb-4 text-sm text-base-content/60">
                    Showing {filteredApplications.length} of {applications.length} applications
                </div>

                {loading ? (
                    <div className="text-center py-16">
                        Loading applications...
                    </div>
                ) : fetchError ? (
                    <div className="text-center py-16">
                        <h3 className="text-xl font-semibold">
                            Could not load applications.
                        </h3>
                        <p className="text-base-content/60 mt-2">
                            You have made too many requests in a short period.
                        </p>

                        <p className="text-base-content/60 mt-2">
                            Your saved applications have not been deleted.
                            Please try again later.
                        </p>
                    </div>
                ) : applications.length === 0 ? (
                    <ApplicationNotFound />
                ) : filteredApplications.length === 0 ? (
                    <div className="text-center py-16">
                         <h3 className="text-xl font-semibold">
                            No matching applications
                        </h3>

                        <p className="text-base-content/60 mt-2">
                            Try changing your search or filters.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredApplications.map((app) => (
                            <ApplicationCard
                            key={app._id}
                            application={app}
                                setApplications={setApplications}
            />
        ))}
    </div>
)}

            </div>
        </div>
    );
};

export default ApplicationsPage;