import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { BadRequestError } from "@/lib/errors.js";

// Serverless (Vercel): filesystem read-only kecuali /tmp — upload bersifat ephemeral
export const UPLOADS_DIR = process.env.VERCEL
  ? "/tmp/uploads"
  : path.resolve(process.cwd(), "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED = new Set([
  "video/mp4",
  "video/webm",
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      return cb(new BadRequestError(`Tipe file ${file.mimetype} tidak didukung`));
    }
    cb(null, true);
  },
});

/* Petakan mimetype ke LibraryType */
export function libraryTypeOf(mimetype: string): "video" | "pdf" | "slide" | "image" {
  if (mimetype.startsWith("video/")) return "video";
  if (mimetype === "application/pdf") return "pdf";
  if (mimetype.startsWith("image/")) return "image";
  return "slide";
}
