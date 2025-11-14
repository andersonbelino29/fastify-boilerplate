import fastifyPlugin from "fastify-plugin";
import cors from "@fastify/cors";
import { FastifyInstance } from "fastify";
import dotenv from "dotenv";

dotenv.config();

const allowedOrigins = [
  "http://localhost:3020",
  "http://localhost:3000",
  "http://localhost:4000",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3020",
  "http://127.0.0.1:4000",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  "http://brieflly.radixdev80.com",
  "https://brieflly.dev.radixweb.net",
  "http://briefllyapi.radixdev80.com",
  "https://briefllyapi.dev.radixweb.net",
];

const corsPlugin = async (fastify: FastifyInstance) => {
  await fastify.register(cors, {
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error("Not allowed by CORS"), false);
      }
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  });
};

export default fastifyPlugin(corsPlugin);
