import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// If you deploy to GitHub Pages as a PROJECT site (username.github.io/REPO_NAME),
// set base to "/REPO_NAME/" below. If you use a custom domain or a USER site
// (username.github.io), leave it as "/".
export default defineConfig({
  plugins: [react()],
  base: "/money-ledger/",
});
