require("./utils/playwright-env");

const path = require("path");
const express = require("express");
const { scrapeGoogle } = require("./scraper/scrape-google");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/scrape", async (req, res) => {
  const keyword =
    typeof req.body?.keyword === "string"
      ? req.body.keyword.trim()
      : "";

  if (!keyword) {
    res.status(400).json({
      error: "Missing keyword. Send JSON body: { \"keyword\": \"...\" }",
    });
    return;
  }

  try {
    const data = await scrapeGoogle(keyword);
    res.json(data);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Scrape failed";
    res.status(500).json({ error: message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`App: http://localhost:${PORT}`);
});

server.requestTimeout = 120_000;
server.headersTimeout = 125_000;
server.timeout = 120_000;
