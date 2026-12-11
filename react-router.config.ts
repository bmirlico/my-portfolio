import type { Config } from "@react-router/dev/config";
import { PRERENDER_PATHS } from "./app/lib/paths";

export default {
  // Static site: every page is rendered to HTML at build time, no runtime server.
  ssr: false,
  prerender: PRERENDER_PATHS,
} satisfies Config;
