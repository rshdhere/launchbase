import { app } from "./app.ts";
import { env } from "./config/env.ts";

const port = env.PORT;
app.listen(port, () => console.log(`API listening on port ${port}`));
