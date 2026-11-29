import express from "express"
import { applicationsRouter } from "./routes/applications.js";

export const app = express();
app.use(express.json());
app.use("/applications", applicationsRouter);
app.get("/health", (req, res) => {
    res.json({ status: "OK" })
});