import { serve } from "bun";
import index from "./index.html";

const server = serve({
  port: Number(process.env.PORT) || 3000,
  routes: {
    "/env.json": () =>
      Response.json(
        {
          BUN_PUBLIC_API_BASE_URL: process.env.BUN_PUBLIC_API_BASE_URL ?? "",
          BUN_PUBLIC_SAMPLE_PHONE: process.env.BUN_PUBLIC_SAMPLE_PHONE ?? "",
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      ),
    "/*": index,
  },
  development: process.env.NODE_ENV !== "production" && {
    hmr: true,
    console: true,
  },
});

console.log(`Server running at ${server.url}`);
