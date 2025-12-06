export const API = (path, options = {}) =>
  fetch("http://localhost:3000" + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  }).then((r) => r.json());
