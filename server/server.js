const express = require("express");
const multer = require("multer");
const fetch = require("node-fetch");
const cors = require("cors");

const app = express();
const upload = multer();
const APPSCRIPT_URL =
"https://script.google.com/macros/s/AKfycbwRcR9DrWx_tusQHVgUCgObllRDC2pJ0II_K8HAF-GDRZ80LFjJpKeXG4SEPWNLMoKj/exec"

app.use(
  cors({
    origin: "http://127.0.0.1:5500",
    methods: ["POST"],
  }),
);

app.post("/contact-form", upload.none(), async (req, res) => {
  try {
    const params = new URLSearchParams(req.body);

    const response = await fetch(APPSCRIPT_URL, {
      method: "POST",
      body: params,
    });

    console.log(response);

    const text = await response.text();
    res.json({ status: "ok", message: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

app.listen(3001, () =>
  console.log("Servidor corriendo en http://localhost:3001"),
);
