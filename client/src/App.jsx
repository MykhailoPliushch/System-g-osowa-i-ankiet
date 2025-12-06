import React, { useEffect, useState } from "react";
import { API } from "./api";
import { io } from "socket.io-client";
import { motion } from "framer-motion";

const socket = io("http://localhost:3000");
const token = localStorage.getItem("vote_token") || crypto.randomUUID();
localStorage.setItem("vote_token", token);

export default function App() {
  const [polls, setPolls] = useState([]);

  const load = () => API("/polls").then(setPolls);

  useEffect(() => {
    load();
    socket.on("update_results", load);
  }, []);

  const vote = async (pollId, optionId) => {
    await API("/vote", {
      method: "POST",
      body: JSON.stringify({
        poll_id: pollId,
        option_id: optionId,
        user_token: token,
      }),
    });
    load();
  };

  return (
    <div className="container">
      <h1>Online Voting System</h1>

      {polls.map((poll) => {
        const total = poll.options.reduce((a, b) => a + b.votes, 0);

        return (
          <motion.div
            key={poll.id}
            className="poll"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2>{poll.question}</h2>

            {poll.options.map((o) => {
              const percent = total ? (o.votes / total) * 100 : 0;

              return (
                <motion.div
                  key={o.id}
                  className="option"
                  whileHover={{ scale: 1.03 }}
                  onClick={() => vote(poll.id, o.id)}
                >
                  {o.text}
                  <motion.div
                    className="progress"
                    initial={{ width: 0 }}
                    animate={{ width: percent + "%" }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        );
      })}
    </div>
  );
}
