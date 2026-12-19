const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

const connectDB = require("./config/db");
const opportunityRoutes = require("./routes/opportunityRoutes");
const activityRoutes = require("./routes/activityRoutes");
const adminAuth = require("./middleware/adminAuth");
const Opportunity = require("./models/Opportunity");

dotenv.config();

const app = express();
app.disable("x-powered-by");

const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean)
    : [];

// Middleware
app.use(cors(
    allowedOrigins.length > 0
        ? {
            origin: (origin, callback) => {
                if (!origin || allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }
                return callback(new Error("Origin not allowed by CORS"));
            }
        }
        : undefined
));
app.use(express.json({ limit: "1mb" }));

app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
});

app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "OpportunityHub API is running!",
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

app.use("/api/opportunities", opportunityRoutes);
app.use("/api/activities", activityRoutes);

app.post("/api/seed", adminAuth, async (req, res, next) => {
    try {
        const count = await Opportunity.countDocuments();
        if (count > 0) {
            return res.json({ success: true, inserted: 0, message: "Sample data already exists" });
        }

        const now = new Date();
        const future = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        const opportunities = [
            { title: "Software Engineering Intern", organization: "Google", category: "Internship", location: "Bangalore, India", description: "Build, test and ship software used by millions of people. Work with experienced engineers across multiple product teams.", eligibility: "Students pursuing a B.Tech, B.E., or equivalent degree", skills: ["JavaScript", "Data Structures", "Algorithms"], deadline: future(21), applicationLink: "https://careers.google.com", featured: true },
            { title: "HackNIT 2026", organization: "NIT Andhra Pradesh", category: "Hackathon", location: "Tadepalligudem, India", description: "A 36-hour student hackathon focused on building technology solutions for real-world campus and community challenges.", eligibility: "Open to college students", skills: ["Python", "React", "Git"], deadline: future(12), applicationLink: "https://www.nitandhra.ac.in", featured: true },
            { title: "National Coding Challenge", organization: "CodeNation", category: "Competition", location: "Remote", description: "Compete in algorithmic and problem-solving rounds with students from across the country.", eligibility: "Undergraduate and postgraduate students", skills: ["C++", "Algorithms", "Problem Solving"], deadline: future(8), applicationLink: "https://codingcompetitions.withgoogle.com", featured: false },
            { title: "Cloud & DevOps Workshop", organization: "AWS Community", category: "Workshop", location: "Hyderabad, India", description: "A hands-on introduction to cloud infrastructure, containers and continuous deployment pipelines.", eligibility: "Beginners and intermediate students", skills: ["Linux", "Docker", "AWS"], deadline: future(28), applicationLink: "https://aws.amazon.com/training", featured: false }
        ];

        await Opportunity.insertMany(opportunities);
        res.status(201).json({ success: true, inserted: opportunities.length });
    } catch (error) {
        next(error);
    }
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
    console.error(error);
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(error.errors).map((item) => item.message)
        });
    }
    if (error.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid resource ID" });
    }
    const status = error.status || (error.message === "Origin not allowed by CORS" ? 403 : 500);
    const message = status >= 500 && process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message || "Internal server error";

    res.status(status).json({
        success: false,
        message
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();
    const server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });

    const shutdown = (signal) => {
        console.log(`Received ${signal}, shutting down gracefully...`);
        server.close(async () => {
            await mongoose.connection.close();
            process.exit(0);
        });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
};

if (require.main === module) {
    startServer();
}

module.exports = app;