const mongoose = require("mongoose");
const User = require("./models/User");
const Player = require("./models/Player");
const Tournament = require("./models/Tournament");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");

app.use(cookieParser());
mongoose
  .connect("YOUR_MONGO_URL_HERE", { dbName: "pyrovolt" })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));
app.post("/api/signup", async (req, res) => {
  const { username, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "User already exists" });

  const hashed = await bcrypt.hash(password, 10);

  const newUser = new User({
    username,
    email,
    password: hashed
  });

  await newUser.save();
  res.json({ message: "Signup successful" });
});
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Wrong password" });

  const token = jwt.sign({ id: user._id }, "secret123", { expiresIn: "7d" });

  res.cookie("token", token, {
    httpOnly: true,
    secure: false
  });

  res.json({ message: "Login successful" });
});
const Razorpay = require("razorpay");

const razor = new Razorpay({
  key_id: "YOUR_KEY_ID",
  key_secret: "YOUR_KEY_SECRET"
});
app.post("/api/payment/order", async (req, res) => {
  const { amount } = req.body;

  const order = await razor.orders.create({
    amount: amount * 100,
    currency: "INR",
    receipt: "rcpt_" + Date.now()
  });

  res.json(order);
});
app.post("/api/tournaments/:id/register", async (req, res) => {
  const { playerName } = req.body;
  const { id } = req.params;

  const tournament = await Tournament.findById(id);
  if (!tournament) return res.status(404).send("Tournament not found");

  tournament.registeredPlayers.push(playerName);
  await tournament.save();

  res.json({ message: "Player Registered" });
});

// server.js
// Basic Express backend for Pyrovolt Esports

const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// -------------------
// In-memory "database"
// -------------------
let games = [
  { id: 1, code: "bgmi", name: "BGMI" },
  { id: 2, code: "freefire", name: "Free Fire" }
];

let players = [
  {
    id: 1,
    nickname: "PYR-Blaze",
    role: "IGL",
    game: "bgmi",
    rank: "Ace",
    country: "India"
  },
  {
    id: 2,
    nickname: "PYR-Static",
    role: "Fragger",
    game: "freefire",
    rank: "Grandmaster",
    country: "India"
  }
];

let tournaments = [
  {
    id: 1,
    title: "Pyrovolt BGMI Showdown",
    game: "bgmi",
    prizePool: 5000,
    entryFee: 50,
    slots: 100,
    date: "2025-11-30",
    status: "Upcoming"
  },
  {
    id: 2,
    title: "Pyrovolt Free Fire Clash",
    game: "freefire",
    prizePool: 3000,
    entryFee: 50,
    slots: 72,
    date: "2025-12-05",
    status: "Upcoming"
  }
];

// -------------
// API ROUTES
// -------------

// Get list of games
app.get("/api/games", (req, res) => {
  res.json(games);
});

// Get all players
app.get("/api/players", (req, res) => {
  res.json(players);
});

// Add a new player
app.post("/api/players", (req, res) => {
  const { nickname, role, game, rank, country } = req.body;

  if (!nickname || !game) {
    return res.status(400).json({ message: "Nickname and game are required." });
  }

  const newPlayer = {
    id: players.length ? players[players.length - 1].id + 1 : 1,
    nickname,
    role: role || "Player",
    game,
    rank: rank || "Unranked",
    country: country || "Unknown"
  };

  players.push(newPlayer);
  res.status(201).json(newPlayer);
});

// Get all tournaments
app.get("/api/tournaments", (req, res) => {
  res.json(tournaments);
});

// Add new tournament
app.post("/api/tournaments", (req, res) => {
  const { title, game, prizePool, entryFee, slots, date, status } = req.body;

  if (!title || !game) {
    return res.status(400).json({ message: "Title and game are required." });
  }

  const newTournament = {
    id: tournaments.length ? tournaments[tournaments.length - 1].id + 1 : 1,
    title,
    game,
    prizePool: Number(prizePool) || 0,
    entryFee: Number(entryFee) || 0,
    slots: Number(slots) || 0,
    date: date || "TBA",
    status: status || "Upcoming"
  };

  tournaments.push(newTournament);
  res.status(201).json(newTournament);
});

// Fallback: serve the frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ------------------
// Start the server
// ------------------
app.listen(PORT, () => {
  console.log(`Pyrovolt server running on http://localhost:${PORT}`);
});
pyrovolt-esports/
  models/
     User.js
     Player.js
     Tournament.js
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

module.exports = mongoose.model("User", UserSchema);
const mongoose = require("mongoose");

const PlayerSchema = new mongoose.Schema({
  nickname: String,
  role: String,
  game: String,
  rank: String,
  country: String
});

module.exports = mongoose.model("Player", PlayerSchema);
const mongoose = require("mongoose");

const TournamentSchema = new mongoose.Schema({
  title: String,
  game: String,
  prizePool: Number,
  entryFee: Number,
  slots: Number,
  date: String,
  status: String,
  registeredPlayers: [String] 
});

module.exports = mongoose.model("Tournament", TournamentSchema);
