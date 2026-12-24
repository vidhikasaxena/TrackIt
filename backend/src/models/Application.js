
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    company: {
        type: String,
        required: true
    },

    role: {
        type: String,
        required: true
    },

    location: String,

    jobType: {
        type: String,
        enum: ["Internship", "Full-time", "Part-time"],
        default: "Internship"
    },

    status: {
        type: String,
        enum: [
            "Interested",
            "Applied",
            "Assessment",
            "Interview",
            "Selected",
            "Rejected"
        ],
        default: "Interested"
    },

    tags: {
        type: [String],
        default: []
    },

    deadline: Date,
    appliedDate: Date,
    jobLink: String,
    notes: String,


    deadlineReminderSent: {
        type: Boolean,
        default: false
    },

    deadlineReminderClaimedAt: {
    type: Date,
    default: null
},


}, { timestamps: true });

const Application = mongoose.model(
    "Application",
    applicationSchema
);

export default Application;
