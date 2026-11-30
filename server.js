import express from "express";
import { AccessToken } from "livekit-server-sdk";

const app = express();
app.use(express.json());

const { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, ALLOWED_ORIGIN } = process.env;

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/", (req, res) => res.send("سهلنهالك server شغال ✅"));

app.post("/token", async (req, res) => {
  const { uid, name, room } = req.body || {};
  if (!uid || !name || !room) {
    return res.status(400).json({ error: "missing uid, name or room" });
  }

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: String(uid).slice(0, 64),
    name: String(name).slice(0, 30),
    ttl: "2h",
  });
  at.addGrant({
    roomJoin: true,
    room: String(room).slice(0, 64),
    canPublish: true,
    canSubscribe: true,
  });

  res.json({ token: await at.toJwt(), url: LIVEKIT_URL });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server on ${port}`));
