import { CookieSerializeOptions } from "@fastify/cookie";
import { FastifyRequest } from "fastify";

const DEMO_DOMAIN_1 = "radixdev80.com";
const DEMO_DOMAIN_2 = "dev.radixweb.net";

type cookieConfig = {
  [key: string]: CookieSerializeOptions;
};

const getCookeConfig = (
  req: FastifyRequest,
  env: "test" | "demo" | "local"
): CookieSerializeOptions => {
  const cookieConfigMap: cookieConfig = {
    demo: {
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      signed: true,
      ...{
        domain: req.hostname.includes(DEMO_DOMAIN_1)
          ? `.${DEMO_DOMAIN_1}`
          : req.hostname.includes(DEMO_DOMAIN_2)
            ? `.${DEMO_DOMAIN_2}`
            : undefined,
      },
    },
    local: {
      path: "/",
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      signed: true,
      ...{
        domain: undefined,
      },
    },
  };

  return cookieConfigMap[env];
};

export default getCookeConfig;
