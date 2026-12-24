
import cron from "node-cron";
import Application from "../models/Application.js";
import "../models/User.js";
import { sendReminderEmail } from "../services/emailService.js";

const TIME_ZONE = "Asia/Kolkata";

const getTomorrowRange = () => {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    const tomorrow = new Date(Date.UTC(
        Number(values.year),
        Number(values.month) - 1,
        Number(values.day) + 1
    ));

    const year = tomorrow.getUTCFullYear();
    const month = String(tomorrow.getUTCMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getUTCDate()).padStart(2, "0");

    const start = new Date(
        `${year}-${month}-${day}T00:00:00+05:30`
    );

    const end = new Date(
        start.getTime() + 24 * 60 * 60 * 1000
    );

    return { start, end };
};

export const checkDeadlineReminders = async () => {
    try {
        const { start, end } = getTomorrowRange();

        const applications = await Application.find({
            deadline: {
                $gte: start,
                $lt: end
            },
            $or: [
                { deadlineReminderSent: false },
                { deadlineReminderSent: { $exists: false } }
            ],
            status: {
                $nin: ["Selected", "Rejected"]
            }
        }).populate("userId", "name email");

        console.log(`Found ${applications.length} upcoming deadlines`);

        for (const application of applications) {
            try {
                const tenMinutesAgo = new Date(
                    Date.now() - 10 * 60 * 1000
                );

                const claimedApplication = await Application.findOneAndUpdate(
                    {
                        _id: application._id,
                        $or: [
                            { deadlineReminderSent: false },
                            { deadlineReminderSent: { $exists: false } }
                        ],
                        $and: [
                            {
                                $or: [
                                    { deadlineReminderClaimedAt: null },
                                    { deadlineReminderClaimedAt: { $exists: false } },
                                    { deadlineReminderClaimedAt: { $lt: tenMinutesAgo } }
                                ]
                            }
                        ]
                    },
                    {
                        $set: {
                            deadlineReminderClaimedAt: new Date()
                        }
                    },
                    {
                        new: true
                    }
                );

                if (!claimedApplication) {
                    console.log(
                        "Reminder already claimed or sent:",
                        application._id
                    );
                    continue;
                }

                const user = application.userId;

                if (!user || !user.email) {
                    console.log("User email not found:", application._id);

                    await Application.updateOne(
                        { _id: application._id },
                        {
                            $set: {
                                deadlineReminderSent: false
                            },
                            $unset: {
                                deadlineReminderClaimedAt: 1
                            }
                        }
                    );

                    continue;
                }

                const subject = `Reminder: ${application.role} deadline is tomorrow!`;

                const message = `
                    <h2>Hello ${user.name || "there"}!</h2>
                    <p>This is a reminder from TrackIT.</p>
                    <p>Your application deadline is tomorrow.</p>
                    <h3>${application.role} at ${application.company}</h3>
                    <p>
                        Deadline:
                        ${new Date(application.deadline).toLocaleDateString("en-IN", {
                            timeZone: TIME_ZONE,
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        })}
                    </p>
                    <p>Make sure you complete your application on time!</p>
                    <p>Regards,<br>TrackIT Team</p>
                `;

                await sendReminderEmail(
                    user.email,
                    subject,
                    message
                );

                await Application.updateOne(
                    { _id: application._id },
                    {
                        $set: {
                            deadlineReminderSent: true
                        },
                        $unset: {
                            deadlineReminderClaimedAt: 1
                        }
                    }
                );

                console.log(
                    "Deadline reminder sent:",
                    application.company
                );

            } catch (error) {
                console.error(
                    "Failed to send reminder for:",
                    application._id,
                    error
                );

                try {
                    await Application.updateOne(
                        { _id: application._id },
                        {
                            $set: {
                                deadlineReminderSent: false
                            },
                            $unset: {
                                deadlineReminderClaimedAt: 1
                            }
                        }
                    );
                } catch (updateError) {
                    console.error(
                        "Failed to release reminder claim:",
                        application._id,
                        updateError
                    );
                }
            }
        }

    } catch (error) {
        console.error("Deadline scheduler error:", error);
    }
};

let schedulerStarted = false;

export const startReminderScheduler = () => {
    if (schedulerStarted) {
        console.log("Deadline reminder scheduler is already running");
        return;
    }

    cron.schedule(
        "0 9 * * *",
        () => {
            console.log("Checking upcoming application deadlines...");
            checkDeadlineReminders();
        },
        {
            timezone: TIME_ZONE
        }
    );

    schedulerStarted = true;

    console.log("Deadline reminder scheduler started");
};
