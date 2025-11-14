import { FastifyInstance } from "fastify";
import fastifyPlugin from "fastify-plugin";
import fastifyCookie from "@fastify/cookie";
import dotenv from "dotenv";

dotenv.config();

const cookiePlugin = (fastify: FastifyInstance) => {
  fastify.register(fastifyCookie, {
    secret: process.env.COOKIE_SECRET,
  });
};

export default fastifyPlugin(cookiePlugin);
