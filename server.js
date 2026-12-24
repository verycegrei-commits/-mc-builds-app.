import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PUBLIC_FILES = new Map([
  ["/", path.resolve(__dirname, "index.html")],
  ["/index.html", path.resolve(__dirname, "index.html")],
  ["/styles.css", path.resolve(__dirname, "styles.css")],
  ["/app.js", path.resolve(__dirname, "app.js")],
  ["/models.js", path.resolve(__dirname, "models.js")]
]);

const DATA_DIR = path.resolve(__dirname, "data");
const TEXTURES_DIR = path.resolve(__dirname, "textures");
const SRC_DIR = path.resolve(__dirname, "src");

const app = express();
app.disable("x-powered-by");

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.get("/favicon.ico", (_req, res) => {
  res.status(204).end();
});

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

for (const [routePath, filePath] of PUBLIC_FILES) {
  app.get(routePath, (_req, res, next) => {
    res.sendFile(filePath, (err) => {
      if (err) next(err);
    });
  });
}

const staticOptions = {
  dotfiles: "deny",
  index: false,
  redirect: false
};

app.use("/data", express.static(DATA_DIR, staticOptions));
app.use("/textures", express.static(TEXTURES_DIR, staticOptions));
app.use("/src", express.static(SRC_DIR, staticOptions));

app.use((_req, res) => {
  res.status(404).type("text/plain; charset=utf-8").send("Not Found");
});

app.use((err, _req, res, _next) => {
  const status = typeof err?.status === "number" && err.status >= 400 && err.status < 500
    ? err.status
    : 500;
  res.status(status).type("text/plain; charset=utf-8").send(status === 404 ? "Not Found" : "Server Error");
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Craftix server listening on http://${HOST}:${PORT}`);
});

server.on("error", (error) => {
  console.error("Failed to start Craftix server:", error);
  process.exit(1);
});
