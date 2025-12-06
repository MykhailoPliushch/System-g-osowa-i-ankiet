const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");
const { Server } = require("socket.io");
const http = require("http");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new Server(server, { cors: "*" });


app.get("/polls", (req, res) => {
  db.all("SELECT * FROM polls", [], (err, polls) => {
    if (err) return res.status(500).json({ error: err.message });

    const pollPromises = polls.map(
      (p) =>
        new Promise((resolve) => {
          db.all(
            "SELECT * FROM options WHERE poll_id = ?",
            [p.id],
            (err2, options) => {
              resolve({ ...p, options });
            }
          );
        })
    );

    Promise.all(pollPromises).then((result) => res.json(result));
  });
});


app.post("/polls", (req, res) => {
  const { question, options } = req.body;

  db.run("INSERT INTO polls (question) VALUES (?)", [question], function () {
    const pollId = this.lastID;

    options.forEach((o) =>
      db.run(
        "INSERT INTO options (poll_id, text) VALUES (?, ?)",
        [pollId, o]
      )
    );

    res.json({ id: pollId, question, options });
  });
});


app.post("/vote", (req, res) => {
  const { option_id, poll_id, user_token } = req.body;

  db.get(
    "SELECT * FROM voted WHERE poll_id = ? AND user_token = ?",
    [poll_id, user_token],
    (err, row) => {
      if (row) return res.status(403).json({ error: "Already voted" });

      db.run("UPDATE options SET votes = votes + 1 WHERE id = ?", [option_id]);

      db.run(
        "INSERT INTO voted (poll_id, user_token) VALUES (?, ?)",
        [poll_id, user_token]
      );

      io.emit("update_results", { poll_id });

      res.json({ success: true });
    }
  );
});

server.listen(3000, () =>
  console.log("✅ Polling server running at http://localhost:3000")
);
