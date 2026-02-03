import express from "express";
import cors from "cors";
import uploadRoutes from "./routes/upload.js";

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

// Routes
app.use("/api", uploadRoutes);

app.listen(5012, () => {
  console.log("Backend running on http://localhost:5012");
});