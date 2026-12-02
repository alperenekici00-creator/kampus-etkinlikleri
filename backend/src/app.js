import express from "express";
import eventRoutes from "./routes/event-routes.js";
import authRoutes from "./routes/auth-routes.js";

export const app = express();

app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ message: "API is healthy", no: "2321032033" }); 
});

app.use("/auth", authRoutes);
app.use("/events", eventRoutes);

app.use((req, res, next) => {
  res.status(404).json({ error: { message: "Endpoint not found" } });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } });
});
