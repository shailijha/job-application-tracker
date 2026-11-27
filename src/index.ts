import express from "express"
import { applicationsRouter } from "./routes/applications.js";

const app = express();
app.use(express.json());
app.use("/applications", applicationsRouter);
const port = Number.parseInt(process.env.PORT || '3000');

app.get("/health", (req, res) => {
  res.json({ status: "OK" });
})

app.listen(port, () => {
  console.log(`Server is running on port http://localhost:${port}`)
});