const express = require('express');
const router = express.Router();

let tutorialList = [];

// POST /api/data
router.post("/", (req, res) => {
    const data = req.body;
    tutorialList.push(data);
    res.json(data);
});

// GET /api/data
router.get("/", (req, res) => {
    res.json(tutorialList);
});

module.exports = router;
