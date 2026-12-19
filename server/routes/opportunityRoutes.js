const express = require("express");
const Opportunity = require("../models/Opportunity");
const UserActivity = require("../models/UserActivity");
const adminAuth = require("../middleware/adminAuth");

const router = express.Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const ALLOWED_FIELDS = [
    "title",
    "organization",
    "category",
    "location",
    "description",
    "eligibility",
    "skills",
    "deadline",
    "applicationLink",
    "featured",
    "status"
];

const pickOpportunityFields = (body = {}) => {
    const payload = {};
    for (const field of ALLOWED_FIELDS) {
        if (body[field] !== undefined) {
            payload[field] = body[field];
        }
    }
    return payload;
};

router.get("/", async (req, res, next) => {
    try {
        const { search, category, location, sort = "newest", status } = req.query;
        const filter = {};

        if (typeof search === "string" && search.trim()) {
            const safeTerm = escapeRegex(search.trim());
            filter.$or = [
                { title: { $regex: safeTerm, $options: "i" } },
                { organization: { $regex: safeTerm, $options: "i" } },
                { skills: { $elemMatch: { $regex: safeTerm, $options: "i" } } }
            ];
        }
        if (typeof category === "string" && category && category !== "All") {
            filter.category = category;
        }
        if (typeof location === "string" && location.trim() && location !== "All") {
            filter.location = { $regex: escapeRegex(location.trim()), $options: "i" };
        }
        if (typeof status === "string" && status) {
            filter.status = status;
        }

        let sortOptions = { createdAt: -1 };
        if (sort === "deadline") sortOptions = { deadline: 1 };
        if (sort === "title") sortOptions = { title: 1 };

        const opportunities = await Opportunity.find(filter).sort(sortOptions);
        res.json({ success: true, count: opportunities.length, opportunities });
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        const opportunity = await Opportunity.findById(req.params.id);
        if (!opportunity) {
            return res.status(404).json({ success: false, message: "Opportunity not found" });
        }
        res.json({ success: true, opportunity });
    } catch (error) {
        next(error);
    }
});

router.post("/", adminAuth, async (req, res, next) => {
    try {
        const opportunity = await Opportunity.create(pickOpportunityFields(req.body));
        res.status(201).json({ success: true, opportunity });
    } catch (error) {
        next(error);
    }
});

router.put("/:id", adminAuth, async (req, res, next) => {
    try {
        const opportunity = await Opportunity.findByIdAndUpdate(
            req.params.id,
            pickOpportunityFields(req.body),
            { returnDocument: "after", runValidators: true }
        );
        if (!opportunity) {
            return res.status(404).json({ success: false, message: "Opportunity not found" });
        }
        res.json({ success: true, opportunity });
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", adminAuth, async (req, res, next) => {
    try {
        const opportunity = await Opportunity.findByIdAndDelete(req.params.id);
        if (!opportunity) {
            return res.status(404).json({ success: false, message: "Opportunity not found" });
        }
        await UserActivity.updateMany(
            {},
            {
                $pull: {
                    savedOpportunities: opportunity._id,
                    applications: { opportunityId: opportunity._id }
                }
            }
        );
        res.json({ success: true, message: "Opportunity deleted" });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
