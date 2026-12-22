import {Redis} from "ioredis";

export const connection = new Redis(process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

// export const connection = new IORedis({
//   host: "localhost",
//   port: 6379,
//   maxRetriesPerRequest: null
// });
