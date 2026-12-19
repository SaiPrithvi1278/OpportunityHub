const crypto = require("crypto");

const adminAuth = (req, res, next) => {
    const secret = req.header("x-admin-secret");
    const expected = process.env.ADMIN_SECRET;

    if (!expected) {
        return res.status(503).json({
            success: false,
            message: "ADMIN_SECRET is not configured on the server"
        });
    }

    if (!secret) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized administrator"
        });
    }

    const secretBuf = Buffer.from(secret);
    const expectedBuf = Buffer.from(expected);
    if (secretBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(secretBuf, expectedBuf)) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized administrator"
        });
    }

    next();
};

module.exports = adminAuth;
