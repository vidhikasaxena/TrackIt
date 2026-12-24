
import Application from "../models/Application.js";

export async function getAllApplication(req, res) {
    try {
        const applications = await Application.find({
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json(applications);

    } catch (error) {
        console.error("error in getAllApplications", error);
        res.status(500).json({
            message: "Internal Server error"
        });
    }
}


export async function updateApplication(req, res) {
    try {
        const {
            company,
            role,
            location,
            jobType,
            status,
            deadline,
            appliedDate,
            jobLink,
            tags,
            notes
        } = req.body;

        if (!company?.trim() || !role?.trim()) {
            return res.status(400).json({
                message: "Company and role are required"
            });
        }

        const application = await Application.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const oldDeadline = application.deadline
            ? new Date(application.deadline).getTime()
            : null;

        const newDeadline = deadline
            ? new Date(deadline).getTime()
            : null;

        if (oldDeadline !== newDeadline) {
            application.deadlineReminderSent = false;
            application.deadlineReminderClaimedAt = null;
        }

        application.company = company;
        application.role = role;
        application.location = location;
        application.jobType = jobType;
        application.status = status;
        application.deadline = deadline;
        application.appliedDate = appliedDate;
        application.jobLink = jobLink;
        application.tags = tags;
        application.notes = notes;

        await application.save();

        res.status(200).json(application);

    } catch (error) {
        console.error("Error in updateApplication controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}


export async function getApplicationById(req, res) {
    try {
        const application = await Application.findOne({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json(application);

    } catch (error) {
        console.error("Error in getApplicationById controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

export async function createApplication(req, res) {
    try {
        const {
            company,
            role,
            location,
            jobType,
            status,
            deadline,
            appliedDate,
            jobLink,
            tags,
            notes
        } = req.body;

        if (!company?.trim() || !role?.trim()) {
            return res.status(400).json({
                message: "Company and role are required"
            });
        }

        const application = new Application({
            company,
            role,
            location,
            jobType,
            status,
            deadline,
            appliedDate,
            jobLink,
            tags,
            notes,
            userId: req.user._id
        });

        await application.save();

        res.status(201).json(application);

    } catch (error) {
        console.error("Error in createApplication controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}

export async function deleteApplication(req, res) {
    try {
        const deletedApplication = await Application.findOneAndDelete({
            _id: req.params.id,
            userId: req.user._id
        });

        if (!deletedApplication) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json({
            message: "Application deleted successfully"
        });

    } catch (error) {
        console.error("Error in deleteApplication controller", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
}
