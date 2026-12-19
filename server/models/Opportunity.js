
const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        organization: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Internship",
                "Hackathon",
                "Competition",
                "Workshop"
            ]
        },

        location: {
            type: String,
            default: "Remote"
        },

        description: {
            type: String,
            required: true
        },

        eligibility: {
            type: String,
            default: "Open to students"
        },

        skills: {
            type: [String],
            default: []
        },

        deadline: {
            type: Date,
            required: true
        },

        applicationLink: {
            type: String,
            required: true
        },

        featured: {
            type: Boolean,
            default: false
        },

        status: {
            type: String,
            enum: ["Active", "Closed"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Opportunity = mongoose.model(
    "Opportunity",
    opportunitySchema
);

module.exports = Opportunity;
