const express = require('express');
const router = express.Router();

router.get("/", (req, res) => {
    res.send(`
        <div>
            <h1>Navbar</h1>
            <nav>
                <a href="/">Home</a> |
                <a href="/about">About Us</a> |
                <a href="./pages/customer/OurProducts">Our Products</a> |
                <a href="/partners">Our Partners</a> |
                <a href="/contact">Contact Us</a> |
                <a href="/reviews">Reviews</a>
            </nav>
        </div>
    `);
});

module.exports = router;
