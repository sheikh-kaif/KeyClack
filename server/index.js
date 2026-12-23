import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error("Set MONGO_URI and JWT_SECRET in server/.env");

const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
}));
const Result = mongoose.model("Result", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true },
  wpm: { type: Number, min: 0, max: 300, required: true },
  accuracy: { type: Number, min: 0, max: 100 }, // empty for freestyle
  ranked: { type: Boolean, default: false }, // counts for the leaderboard
}, { timestamps: true }));

const app = express();
app.use(express.json({ limit: "10kb" }));
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const session = (u) => ({ username: u.username, token: jwt.sign({ id: u.id }, JWT_SECRET, { expiresIn: "7d" }) });
const creds = (req) => {
  const { username, password } = req.body;
  return typeof username === "string" && typeof password === "string" &&
    /^\w{3,20}$/.test(username) && password.length >= 8 ? { username: username.toLowerCase(), password } : null;
};
const BAD = "Username: 3–20 letters or numbers. Password: at least 8 characters.";

app.post("/api/register", wrap(async (req, res) => {
  const c = creds(req);
  if (!c) return res.status(400).json({ error: BAD });
  if (await User.exists({ username: c.username })) return res.status(409).json({ error: "That username is taken." });
  res.json(session(await User.create({ username: c.username, password: await bcrypt.hash(c.password, 10) })));
}));
app.post("/api/login", wrap(async (req, res) => {
  const c = creds(req);
  const u = c && await User.findOne({ username: c.username });
  if (!u || !(await bcrypt.compare(c.password, u.password))) return res.status(401).json({ error: "Wrong username or password." });
  res.json(session(u));
}));

const auth = (req, res, next) => {
  try { req.userId = jwt.verify(req.headers.authorization?.split(" ")[1], JWT_SECRET).id; next(); }
  catch { res.status(401).json({ error: "Please log in again." }); }
};
app.get("/api/results", auth, wrap(async (req, res) => {
  res.json(await Result.find({ user: req.userId }).sort("-createdAt").limit(10));
}));
app.post("/api/results", auth, wrap(async (req, res) => {
  const { wpm, accuracy } = req.body;
  const ranked = req.body.ranked === true && accuracy >= 90;
  res.json(await Result.create({ user: req.userId, wpm, accuracy, ranked }));
}));
app.get("/api/leaderboard", auth, wrap(async (req, res) => {
  res.json(await Result.aggregate([
    { $match: { ranked: true } },
    { $sort: { wpm: -1, accuracy: -1 } },
    { $group: { _id: "$user", wpm: { $first: "$wpm" }, accuracy: { $first: "$accuracy" } } },
    { $sort: { wpm: -1, accuracy: -1 } },
    { $limit: 10 },
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "u" } },
    { $unwind: "$u" },
    { $project: { _id: 0, username: "$u.username", wpm: 1, accuracy: 1 } },
  ]));
}));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ error: "Server error. Try again." }); });

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
