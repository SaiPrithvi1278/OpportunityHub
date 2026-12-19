const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        opportunityId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity",
            required: true
        },
        status: {
            type: String,
            enum: ["Interested", "Applied", "Rejected"],
            default: "Interested"
        }
    },
    { _id: false }
);

const userActivitySchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        savedOpportunities: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Opportunity"
            }
        ],
        applications: [applicationSchema]
    },
    { timestamps: true }
);

module.exports = mongoose.model("UserActivity", userActivitySchema);
