import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const root = resolve(process.env.KWS_TEST_BACKEND_DIR ?? "../KWS_AI_workforce_backend");
const fromBackend = createRequire(resolve(root, "package.json"));
const { createApp } = fromBackend("./dist/app.js");
const { loadEnv } = fromBackend("./dist/config/env.js");
const { createOrganization } = fromBackend("./dist/workforce/identity.js");
const { saveAgent, publish } = fromBackend("./dist/workforce/agents.js");
const { MongoMemoryReplSet } = fromBackend("mongodb-memory-server-core");
const mongoose = fromBackend("mongoose");
const bcrypt = fromBackend("bcryptjs");
const passcode = process.env.KWS_TEST_FOUNDER_PASSCODE;
if (!passcode) throw new Error("Run this sandbox through npm run test:connected.");

const frontendOrigin = "http://127.0.0.1:3101";
const randomSecret = () => randomBytes(32).toString("hex");
const mongo = await MongoMemoryReplSet.create({
  binary: { version: "7.0.50" },
  // Playwright signals the web server's process group. Keep Mongo alive for ordered shutdown.
  replSet: { count: 1, ip: "127.0.0.1", storageEngine: "wiredTiger", spawn: { detached: true } },
});
let server;
let frontend;
const shutdown = new AbortController();
for (const signal of ["SIGTERM", "SIGINT"]) process.once(signal, () => shutdown.abort());

try {
  const uri = mongo.getUri("kws_connected_test");
  // Create only the offline Express app. The production entry point can enable live providers or workers.
  const app = createApp(loadEnv({
    NODE_ENV: "test", MONGODB_URI: uri, FRONTEND_ORIGIN: frontendOrigin,
    JWT_SECRET: randomSecret(), ADMIN_ID_HASH: bcrypt.hashSync(randomSecret(), 4),
    ADMIN_PASSWORD_HASH: bcrypt.hashSync(randomSecret(), 4),
  }));
  await mongoose.connect(uri);
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  const { organizationId, token } = await createOrganization({ name: "Synthetic Billie integration" });
  const other = await saveAgent(organizationId, { name: "Synthetic unrelated employee", instructions: "Sandbox fixture." });
  await publish(organizationId, other.id);
  const agent = await saveAgent(organizationId, { name: "Billie", instructions: "Use approved synthetic knowledge." });
  await publish(organizationId, agent.id);
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not bind the synthetic API server.");

  const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
  frontend = spawn(process.execPath, [next, "dev", "--hostname", "127.0.0.1", "--port", "3101"], {
    stdio: "inherit",
    env: {
      ...process.env, NODE_ENV: "development", KWS_APP_MODE: "connected", KWS_BILLIE_AGENT_ID: "",
      KWS_BACKEND_URL: `http://127.0.0.1:${address.port}`, KWS_BACKEND_OWNER_TOKEN: token,
      KWS_SESSION_SECRET: randomSecret(), KWS_FOUNDER_PASSCODE: passcode,
    },
  });
  const [code] = await once(frontend, "exit", { signal: shutdown.signal });
  if (code !== 0) throw new Error("The connected frontend exited unexpectedly.");
} catch (error) {
  if (!shutdown.signal.aborted) throw error;
} finally {
  frontend?.kill("SIGTERM");
  if (server) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  await mongoose.disconnect();
  await mongo.stop();
}
