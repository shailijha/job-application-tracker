import { app } from "./app.js"

const port = Number.parseInt(process.env.PORT || '3000');

app.listen(port, () => {
  console.log(`Server is running on port http://localhost:${port}`)
});