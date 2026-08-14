import { runMigrations } from "@workspace/db";
import app from "./app";
import { logger } from "./lib/logger";
import { seedDemoUsersIfEmpty } from "./seed";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function start(): Promise<void> {
  // Apply pending schema migrations before serving any request — routes
  // depend on columns the migrations introduce.
  await runMigrations((msg) => logger.info(msg));

  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port }, "Server listening");
    void seedDemoUsersIfEmpty({
      info: (msg) => logger.info(msg),
      error: (obj, msg) => logger.error(obj, msg),
    });
  });
}

start().catch((err) => {
  logger.error({ err }, "Startup failed (migrations)");
  process.exit(1);
});
