const path = require("node:path"),
  fs = require("node:fs"),
  { spawn } = require("node:child_process"),
  { once } = require("node:events"),
  { randomUUID } = require("node:crypto");
const { MongoMemoryServer } = require("mongodb-memory-server");
const root = path.resolve(__dirname, "../..");
const mongoose = require(
  require.resolve("mongoose", { paths: [path.join(root, "backend")] }),
);
const dbName = "vt_e2e_test_" + randomUUID().replaceAll("-", "");
const record = {
  startedAt: new Date().toISOString(),
  dbName,
  databaseRemoved: false,
};
let mongo, server;
async function main() {
  const mongoEndpoint = process.env.TEST_MONGODB_SERVER;
  if (mongoEndpoint && !/^mongodb:\/\/(127\.0\.0\.1|localhost):\d+$/.test(mongoEndpoint)) {
    throw Error("TEST_MONGODB_SERVER debe apuntar a un MongoDB de pruebas local");
  }
  if (!mongoEndpoint) {
    mongo = await MongoMemoryServer.create({
      binary: {
        version: "8.0.16",
        ...(process.env.MONGOMS_SYSTEM_BINARY
          ? { systemBinary: process.env.MONGOMS_SYSTEM_BINARY }
          : {}),
      },
      instance: { ip: "127.0.0.1", dbName },
    });
  }
  await mongoose.connect(mongoEndpoint || mongo.getUri(), { dbName, serverSelectionTimeoutMS: 5000 });
  await require("../../backend/src/models/User").init();
  const app = require("../../backend/src/app");
  server = app.listen(4000, "127.0.0.1");
  await once(server, "listening");
  console.log(
    "Entorno E2E real: http://localhost:4000; base temporal " + dbName,
  );
  const child = spawn(
    process.execPath,
    [require.resolve("@playwright/test/cli"), "test", ...process.argv.slice(2)],
    { cwd: path.join(root, "e2e-tests"), stdio: "inherit", windowsHide: true },
  );
  const [code] = await once(child, "close");
  process.exitCode = code ?? 1;
  record.exitCode = process.exitCode;
}
main()
  .catch((e) => {
    console.error(e);
    record.error = e.message;
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      if (server?.listening) {
        server.closeAllConnections();
        await new Promise((resolve) => server.close(resolve));
      }
      if (mongoose.connection.readyState === 1) {
        if (
          mongoose.connection.name !== dbName ||
          !/^vt_e2e_test_[a-f0-9]{32}$/.test(dbName)
        )
          throw Error("Base temporal no reconocida");
        await mongoose.connection.dropDatabase();
        record.databaseRemoved = !(
          await mongoose.connection.db.admin().listDatabases()
        ).databases.some((d) => d.name === dbName);
        if (!record.databaseRemoved)
          throw Error("No se pudo comprobar la limpieza");
      }
    } catch (e) {
      console.error(e);
      record.cleanupError = e.message;
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
      if (mongo) await mongo.stop();
    }
    record.finishedAt = new Date().toISOString();
    fs.writeFileSync(
      path.join(root, "e2e-tests/environment.json"),
      JSON.stringify(record, null, 2),
    );
    console.log("Base temporal eliminada: " + record.databaseRemoved);
  });
