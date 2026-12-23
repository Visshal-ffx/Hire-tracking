"use strict";

const { env } = require("./config/env");
const { verifyDatabaseConnection, disconnectDatabase } = require("./config/database");
const { app } = require("./app");

async function start() {
  try {
    const db = await verifyDatabaseConnection();
    console.log(`[HireTrack API] PostgreSQL connected (${db.target})`);
  } catch (err) {
    console.error(`[HireTrack API] Startup DB check failed: ${err.message}`);
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`[HireTrack API] Listening on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    console.log(`[HireTrack API] Received ${signal}. Closing server...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start();
