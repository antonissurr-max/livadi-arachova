import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { availabilityApi } from "./vite.availability";

export default defineConfig({
  plugins: [react(), availabilityApi()],
});
