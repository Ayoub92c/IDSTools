const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const readline = require('readline');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static(path.join(__dirname)));

app.get('/search', (req, res) => {
  const { query, type } = req.query;
  if (!query || !type) {
    return res.status(400).json({ error: 'Missing query or type' });
  }

  if (type === 'discord') {
    searchDiscord(query, res);
  } else if (type === 'fivem') {
    searchFiveM(query, res);
  } else if (type === 'mc') {
    searchMinecraft(query, res);
  } else if (type === 'virustotal') {
    searchVirusTotal(query, res);
  } else if (type === 'phone') {
    searchPhone(query, res);
  } else if (type === 'other') {
    searchOther(query, res);
  } else {
    res.status(400).json({ error: 'Invalid type' });
  }
});

function searchDiscord(query, res) {
  const results = [];
  fs.createReadStream(path.join(__dirname, 'DB', 'discord', 'discord.csv'))
    .pipe(csv())
    .on('data', (data) => {
      if (data.id === query) {
        results.push(data);
      }
    })
    .on('end', () => {
      res.json({ results });
    })
    .on('error', (err) => {
      res.status(500).json({ error: err.message });
    });
}

async function searchFiveM(query, res) {
  const results = [];
  const baseDir = path.join(__dirname, 'DB', 'fivem');
  const queryStr = String(query).trim();
  const fileExts = new Set(['.txt', '.sql', '.csv']);
  const ipRegex = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/;

  async function processFile(filePath, fileName) {
    return new Promise((resolve) => {
      const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
      const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

      rl.on('line', line => {
        if (!line.includes(queryStr)) return;

        // Try parse as JSON line (common in some dumps)
        try {
          const data = JSON.parse(line);
          const identifiers = data.identifiers || [];
          const hasIdentifier = identifiers.some(id => {
            const [key, value] = id.split(':');
            return value === queryStr && ['license', 'license2', 'steam', 'xbl', 'live', 'discord', 'fivem'].includes(key);
          });
          const hasId = String(data.id) === queryStr;
          const hasName = data.name && data.name.toLowerCase().includes(queryStr.toLowerCase());

          if (hasIdentifier || hasId || hasName) {
            results.push({ ...data, server: fileName.replace(path.extname(fileName), '') });
            return;
          }
        } catch (e) {
          // not JSON
        }

        // Fallback: if the line contains the query, capture IP if available
        const ipMatch = line.match(ipRegex);
        const endpoint = ipMatch ? ipMatch[1] : null;
        results.push({ server: fileName.replace(path.extname(fileName), ''), endpoint, raw: line.trim() });
      });

      rl.on('close', () => resolve());
      rl.on('error', () => resolve());
    });
  }

  async function walk(dir) {
    let entries;
    try {
      entries = await fs.promises.readdir(dir, { withFileTypes: true });
    } catch (e) {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else {
        const ext = path.extname(entry.name).toLowerCase();
        if (!fileExts.has(ext)) continue;
        await processFile(fullPath, entry.name);
      }
    }
  }

  await walk(baseDir);
  res.json({ results });
}

function searchMinecraft(query, res) {
  const results = [];
  const dirPath = path.join(__dirname, 'DB', 'minecraft', '!Minecraft DBs');
  fs.readdir(dirPath, (err, files) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    let fileCount = 0;
    const totalFiles = files.length;
    if (totalFiles === 0) return res.json({ results });

    files.forEach(file => {
      if (path.extname(file) === '.csv') {
        const filePath = path.join(dirPath, file);
        fs.createReadStream(filePath)
          .pipe(csv())
          .on('data', (data) => {
            if (data.id === query) {
              results.push(data);
            }
          })
          .on('end', () => {
            fileCount++;
            if (fileCount === totalFiles) res.json({ results });
          })
          .on('error', (err) => {
            console.error(err);
            fileCount++;
            if (fileCount === totalFiles) res.json({ results });
          });
      } else {
        fileCount++;
        if (fileCount === totalFiles) res.json({ results });
      }
    });
  });
}

function searchOther(query, res) {
  // For now, return empty
  res.json({ results: [] });
}

async function searchVirusTotal(query, res) {
  const apiKey = 'bd6eb2f76025307b05803b6d352f00a8b99652930dfc515a52e51b7678387fd6';
  const isUrl = /^https?:\/\//.test(query);

  try {
    let url, method, body;
    if (isUrl) {
      // Scan URL
      url = 'https://www.virustotal.com/api/v3/urls';
      method = 'POST';
      body = new URLSearchParams({ url: query });
    } else {
      // Assume hash, get report
      url = `https://www.virustotal.com/api/v3/files/${query}`;
      method = 'GET';
      body = null;
    }

    const headers = {
      'x-apikey': apiKey,
      'Content-Type': 'application/x-www-form-urlencoded'
    };

    const response = await fetch(url, { method, headers, body });
    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || 'API error' });
    }

    if (isUrl) {
      // For URL, get the analysis
      const analysisId = data.data.id;
      const analysisUrl = `https://www.virustotal.com/api/v3/analyses/${analysisId}`;

      // Poll for completion
      let analysis;
      for (let i = 0; i < 30; i++) { // max 30 attempts
        await new Promise(resolve => setTimeout(resolve, 2000)); // wait 2s
        const analysisResponse = await fetch(analysisUrl, { headers: { 'x-apikey': apiKey } });
        analysis = await analysisResponse.json();
        if (analysis.data.attributes.status === 'completed') break;
      }

      res.json({ results: [analysis] });
    } else {
      // For hash, data is the report
      res.json({ results: [data] });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function searchPhone(query, res) {
  const apiKey = 'A249A0082FF54A7CA0E9EB8421325870';
  const url = `https://veriphone.io/v2/verify?phone=${encodeURIComponent(query)}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.status !== 'success') {
      return res.status(500).json({ error: data.message || 'API error' });
    }

    res.json({ results: [data] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

let serverReady = false;
let readyProgress = 0;

async function scanDbProgress() {
  // Quickly count files without reading their contents (faster startup).
  const base = path.join(__dirname, 'DB');
  const fileExts = new Set(['.txt', '.sql', '.csv']);
  let total = 0;

  async function walk(dir) {
    const entries = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (fileExts.has(path.extname(entry.name).toLowerCase())) {
        total += 1;
      }
    }
  }

  try {
    await walk(base);
  } catch (e) {
    total = 0;
  }

  serverReady = true;
  readyProgress = 100;
}

app.get('/ready', (req, res) => {
  res.json({ ready: serverReady, progress: readyProgress });
});

scanDbProgress().catch(() => {
  serverReady = true;
  readyProgress = 100;
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});