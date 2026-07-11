// Entry serverless Vercel — Express app diekspor sebagai handler (tanpa listen)
import { createApp } from "../dist/app.js";

const app = createApp();
export default app;
