const express = require("express");
const mongoose = require("mongoose");
const UserActivity = require("../models/UserActivity");
const Opportunity = require("../models/Opportunity");

const router = express.Router();

const isValidUserId = (userId) =>
    typeof userId === "string" && userId.trim().length > 0 && userId.trim().length <= 128;

router.get("/:userId", async (req, res, next) => {
    try {
        const userId = req.params.userId.trim();
        if (!isValidUserId(userId)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const activity = await UserActivity.findOne({ userId })
            .populate("savedOpportunities")
            .populate("applications.opportunityId");
        res.json({
            success: true,
            activity: activity || { userId, savedOpportunities: [], applications: [] }
        });
    } catch (error) {
        next(error);
    }
});

router.post("/:userId/save", async (req, res, next) => {
    try {
        const userId = req.params.userId.trim();
        if (!isValidUserId(userId)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const { opportunityId } = req.body || {};
        if (!mongoose.isValidObjectId(opportunityId)) {
            return res.status(400).json({ success: false, message: "Invalid opportunity ID" });
        }

        const exists = await Opportunity.exists({ _id: opportunityId });
        if (!exists) {
            return res.status(404).json({ success: false, message: "Opportunity not found" });
        }

        let activity = await UserActivity.findOne({ userId });
        if (!activity) {
            activity = new UserActivity({ userId, savedOpportunities: [] });
        }

        const alreadySaved = activity.savedOpportunities.some(
            (id) => id.toString() === opportunityId
        );
        if (alreadySaved) {
            activity.savedOpportunities = activity.savedOpportunities.filter(
                (id) => id.toString() !== opportunityId
            );
        } else {
            activity.savedOpportunities.push(opportunityId);
        }

        await activity.save();
        await activity.populate("savedOpportunities");
        res.json({ success: true, savedOpportunities: activity.savedOpportunities });
    } catch (error) {
        next(error);
    }
});

router.put("/:userId/application", async (req, res, next) => {
    try {
        const userId = req.params.userId.trim();
        if (!isValidUserId(userId)) {
            return res.status(400).json({ success: false, message: "Invalid user ID" });
        }

        const { opportunityId, status } = req.body || {};
        if (!mongoose.isValidObjectId(opportunityId)) {
            return res.status(400).json({ success: false, message: "Invalid opportunity ID" });
        }
        if (!["Interested", "Applied", "Rejected"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid application status" });
        }

        const exists = await Opportunity.exists({ _id: opportunityId });
        if (!exists) {
            return res.status(404).json({ success: false, message: "Opportunity not found" });
        }

        let activity = await UserActivity.findOne({ userId });
        if (!activity) {
            activity = new UserActivity({ userId, applications: [] });
        }

        const index = activity.applications.findIndex(
            (item) => item.opportunityId.toString() === opportunityId
        );
        if (index >= 0) {
            activity.applications[index].status = status;
        } else {
            activity.applications.push({ opportunityId, status });
        }

        await activity.save();
        await activity.populate("applications.opportunityId");
        res.json({ success: true, applications: activity.applications });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
