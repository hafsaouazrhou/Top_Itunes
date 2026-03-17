const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

const PORT = 3000;


const ITUNES_HOST = "itunes.apple.com";
const ITUNES_PATH = "/us/rss/topsongs/limit=10/xml";

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");

  
  if (req.url === "/api/songs") {
    const options = {
      hostname: ITUNES_HOST,
      path: ITUNES_PATH,
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; NodeJS proxy)",
        "Accept": "application/xml, text/xml, */*",
      },
    };

    const itunesReq = https.request(options, (itunesRes) => {
      console.log("iTunes status:", itunesRes.statusCode);

      // Suivre les redirections (301/302)
      if (itunesRes.statusCode === 301 || itunesRes.statusCode === 302) {
        const location = itunesRes.headers.location;
        console.log("Redirect to:", location);
        https.get(location, (redirectRes) => {
          let data = "";
          redirectRes.on("data", (chunk) => (data += chunk));
          redirectRes.on("end", () => sendXML(res, data));
        }).on("error", (err) => sendError(res, err));
        return;
      }

      let data = "";
      itunesRes.on("data", (chunk) => (data += chunk));
      itunesRes.on("end", () => sendXML(res, data));
    });

    itunesReq.on("error", (err) => {
      console.error("iTunes request error:", err.message);
      sendError(res, err);
    });

    itunesReq.setTimeout(10000, () => {
      itunesReq.destroy();
      sendError(res, new Error("Timeout — iTunes API ne répond pas"));
    });

    itunesReq.end();
    return;
  }

 
  if (req.url === "/" || req.url === "/index.html") {
    const filePath = path.join(__dirname, "public", "index.html");
    fs.readFile(filePath, (err, content) => {
      if (err) { res.writeHead(500); res.end("Erreur serveur"); return; }
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(content);
    });
    return;
  }

 
  if (req.url === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

function sendXML(res, data) {
  res.writeHead(200, { "Content-Type": "application/xml; charset=utf-8" });
  res.end(data);
}

function sendError(res, err) {
  res.writeHead(500, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: err.message }));
}

server.listen(PORT, () => {
  console.log(`✅ Serveur démarré → http://localhost:${PORT}`);
  console.log(`📡 Proxy iTunes → https://${ITUNES_HOST}${ITUNES_PATH}`);
});
