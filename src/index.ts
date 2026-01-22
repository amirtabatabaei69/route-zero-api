import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";



async function main() {
  try {

    await connectDB();




    const app = createApp();

    const PORT = env.port;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} in ${env.nodeEnv} mode`);
    });

  } catch (err) {
    console.error(`Startup error: ${(err as Error).message}`);
    process.exit(1);
  }
}

main();
