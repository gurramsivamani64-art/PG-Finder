const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { protect, restrictTo } = require("../middleware/auth");

const dir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: dir,
  filename: (req, file, cb) =>
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname).toLowerCase()
    ),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith("image/")
      ? cb(null, true)
      : cb(new Error("Only images are allowed")),
});

router.post("/", protect, restrictTo("owner"), upload.array("images", 5), (req, res) => {
  if (!req.files || req.files.length === 0)
    return res.status(400).json({ message: "No images uploaded" });

  const base = `${req.protocol}://${req.get("host")}`;
  res.json({ urls: req.files.map((f) => `${base}/uploads/${f.filename}`) });
});
// Tenants upload one proof photo (e.g. a rent receipt) for a review
router.post("/proof", protect, restrictTo("tenant"), upload.single("proof"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No image uploaded" });

  const base = `${req.protocol}://${req.get("host")}`;
  res.json({ url: `${base}/uploads/${req.file.filename}` });
});
module.exports = router;