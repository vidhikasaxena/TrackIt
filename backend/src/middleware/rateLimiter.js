
import {
    userRateLimit,
    authRateLimit
} from "../config/upstash.js";

export const rateLimiter = async (req, res, next) => {
    try {
        const userId = req.user._id.toString();

        const { success } = await userRateLimit.limit(
            `user:${userId}`
        );

        if (!success) {
            return res.status(429).json({
                message: "Too many requests, please try again later"
            });
        }

        next();

    } catch (error) {
        console.log("User rate limiter error:", error);
        next(error);
    }
};

export const loginRateLimiter = async (req, res, next) => {
    try {
        const ip = req.ip;

        const { success } = await authRateLimit.limit(
            `login:${ip}`
        );

        if (!success) {
            return res.status(429).json({
                message: "Too many login attempts. Please try again later."
            });
        }

        next();

    } catch (error) {
        console.log("Login rate limiter error:", error);
        next(error);
    }
};
