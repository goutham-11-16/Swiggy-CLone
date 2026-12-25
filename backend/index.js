const { onRequest } = require("firebase-functions/v2/https");
const app = require("./src/app");

// Deployed as: https://<region>-<project-id>.cloudfunctions.net/api/...
exports.api = onRequest({ region: "asia-south1", cors: true }, app);
