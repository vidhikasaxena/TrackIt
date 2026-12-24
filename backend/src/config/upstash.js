import {Ratelimit} from "@upstash/ratelimit";
import {Redis} from "@upstash/redis";
import dotenv from "dotenv";

dotenv.config();

export const userRateLimit=new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(25,"5 s")
})

export const authRateLimit = new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(10, "1 m")
});

