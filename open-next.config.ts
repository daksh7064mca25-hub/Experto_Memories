import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Incremental cache via R2 is intentionally disabled by default so free-tier
  // deployment works without provisioning an extra cache bucket upfront.
  // See https://opennext.js.org/cloudflare/caching to enable R2 cache later.
});
