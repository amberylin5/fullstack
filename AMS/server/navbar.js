const express = require('express');
const router = express.Router();

router.get("/", (req, res) => {
    res.send(`
        <div>
            <h1>Navbar</h1>
            <nav>
                <a href="/">Home</a> |
                <a href="/about">About</a> |
                <a href="/contact">Contact</a>
            </nav>
        </div>
    `);
});

module.exports = router;
