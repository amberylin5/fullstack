require('dotenv').config()
const express = require('express');
const cors = require('cors');
const app = express();
// Enable CORS
app.use(cors({
origin: process.env.CLIENT_URL
}));

const navbarRoute = require('./navbar');
app.use("/navbar", navbarRoute);

app.get("/", (req, res) => {
    res.redirect("/navbar");
});

let port = process.env.APP_PORT;
app.listen(port, () => {
    console.log(`Sever running on http://localhost:${port}`);
});