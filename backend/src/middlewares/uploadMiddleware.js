import fs from "fs";
import path from "path";
import multer from "multer";

const uploadDir = path.resolve("uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`)
});

export const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    if (file.fieldname === "file") {
      const csvAllowed = ["text/csv", "application/vnd.ms-excel"];
      if (!csvAllowed.includes(file.mimetype) && !file.originalname.toLowerCase().endsWith(".csv")) {
        return cb(new Error("Only CSV files are allowed for bulk upload"));
      }
      return cb(null, true);
    }
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Only image files are allowed for signatures"));
    return cb(null, true);
  }
});
