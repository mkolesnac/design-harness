import Fastify, { type FastifyError } from "fastify";
import formbody from "@fastify/formbody";
import multipart from "@fastify/multipart";
import { limits } from "./config.js";
import { createDeps } from "./deps.js";
import { orderRoutes } from "./routes/orders.js";
import { posterRoutes } from "./routes/posters.js";
import * as pages from "./web/pages.js";
import { UserFacingError } from "./web/pages.js";

const mb = limits.uploadBytes / 1024 / 1024;

/** Errors thrown by @fastify/multipart while reading an upload. */
const UPLOAD_ERRORS: Record<string, string> = {
  FST_REQ_FILE_TOO_LARGE: `One of the files is larger than ${mb} MB. If it is a FIT file, export GPX instead; if it is GPX, it may include heart rate and power for every second, which some apps let you leave out.`,
  FST_FILES_LIMIT: `A poster can have at most ${limits.tracksPerPoster} tracks.`,
  FST_PARTS_LIMIT: `A poster can have at most ${limits.tracksPerPoster} tracks.`,
  FST_INVALID_MULTIPART_CONTENT_TYPE: "Choose a file to upload.",
};

const deps = await createDeps("web");

const app = Fastify({
  logger: { level: deps.config.NODE_ENV === "production" ? "info" : "debug" },
  trustProxy: true, // behind Caddy
  bodyLimit: 64 * 1024, // form posts; uploads have their own limit below
});

await app.register(formbody);
await app.register(multipart, {
  limits: { fileSize: limits.uploadBytes, files: limits.tracksPerPoster, fields: 10 },
  throwFileSizeLimit: true,
});

app.get("/", async (_req, reply) => reply.type("text/html").send(pages.uploadPage()));

app.get("/healthz", async () => {
  await deps.db.query("select 1");
  return { ok: true };
});

await posterRoutes(app, deps);
await orderRoutes(app, deps);

app.setNotFoundHandler((_req, reply) =>
  reply.code(404).type("text/html").send(pages.messagePage("Not found", "There is nothing at this address.")),
);

app.setErrorHandler((err: FastifyError, req, reply) => {
  if (err instanceof UserFacingError) {
    return reply.code(err.status).type("text/html").send(pages.messagePage("That did not work", err.message, req.headers.referer));
  }
  const uploadMessage = err.code ? UPLOAD_ERRORS[err.code] : undefined;
  if (uploadMessage) {
    return reply.code(413).type("text/html").send(pages.messagePage("Upload not accepted", uploadMessage));
  }
  req.log.error({ err }, "unhandled error");
  return reply
    .code(500)
    .type("text/html")
    .send(
      pages.messagePage(
        "Something went wrong on our side",
        `Try again in a minute. If it keeps happening, email ${pages.SUPPORT_EMAIL} and include the address of the page you were on.`,
      ),
    );
});

const shutdown = async () => {
  await app.close();
  await deps.boss.stop({ graceful: true, timeout: 10_000 });
  await deps.db.end();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

await app.listen({ port: deps.config.PORT, host: "127.0.0.1" });
