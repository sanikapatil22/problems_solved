import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch'; // npm install node-fetch

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// ---------------- Utility function ----------------
async function fetchSolved(platform, username) {
  switch(platform.toLowerCase()) {
    case 'codeforces': {
      const res = await fetch(`https://codeforces.com/api/user.status?handle=${username}`);
      const data = await res.json();
      if (data.status !== "OK") throw new Error("User not found");
      const solved = new Set();
      data.result.forEach(sub => {
        if (sub.verdict === "OK") solved.add(`${sub.problem.contestId}-${sub.problem.index}`);
      });
      return solved.size;
    }

    case 'leetcode': {
      const res = await fetch(`https://leetcode-stats-api.herokuapp.com/${username}`);
      const data = await res.json();
      if (data.error) throw new Error("User not found");
      return data.totalSolved || 0;
    }

    case 'codechef': {
      const res = await fetch(`https://competitive-coding-api.herokuapp.com/api/codechef/${username}`);
      const data = await res.json();
      if (data.error) throw new Error("User not found");
      return data.fullySolved || 0;
    }

    case 'atcoder': {
      const res = await fetch(`https://competitive-coding-api.herokuapp.com/api/atcoder/${username}`);
      const data = await res.json();
      if (data.error) throw new Error("User not found");
      return data.fullySolved || 0;
    }

    case 'hackerrank': {
      const res = await fetch(`https://competitive-coding-api.herokuapp.com/api/hackerrank/${username}`);
      const data = await res.json();
      if (data.error) throw new Error("User not found");
      return data.fullySolved || 0;
    }

    default:
      throw new Error("Unsupported platform");
  }
}

// ---------------- API endpoint ----------------
app.get('/api/:platform/:username', async (req, res) => {
  const { platform, username } = req.params;
  try {
    const solved = await fetchSolved(platform, username);
    res.json({ solved });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});