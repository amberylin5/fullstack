const express = require('express');
const router = express.Router();
const { Data } = require('../models');
const yup = require('yup');
const { Op } = require('sequelize');


router.post("/", async (req, res) => {
    console.log("Received body:", req.body);
    // ...existing code...
    try {
        // ...existing code...
        let result = await Data.create(dataItem);
        console.log("Created:", result);
        res.json(result);
    }
    catch (err) {
        console.error("Error in POST /api/data:", err);
        res.status(400).json({ errors: err.errors || err.message });
    }
});

router.get("/:id", async (req, res) => {
    let id = req.params.id;

    if(isNAN (id)) {
        return res.status(400).json({Message: "Invalid ID format." });
    }
    
    console.log("Requested ID:", id); // Add this line

    try {
        const dataItem = await Data.findByPk(id);

        if (!dataItem) {
            return res.status(404).json({ message: `Data with id ${id} not found.` });
        }
        res.json(dataItem);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

router.put("/:id", async (req, res) => {
        let id = req.params.id;
        let data = req.body;
        let num = await Data.update(data, {
            where: { id: id }
        });
        if (num == 1) {
            res.json({
                message: "Data updated successfully."
            });
        }
        else {
            res.status(400).json({
                message: `Cannot update data with id ${id}.`
            });
        }
    });

    router.delete("/:id", async (req, res) => {
        let id = req.params.id;
        let num = await Data.destroy({
            where: { id: id }
        })
        if (num == 1) {
            res.json({
                message: "Data was deleted successfully."
            });
        }
        else {
            res.status(400).json({
                message: `Cannot delete data with id ${id}.`
            });
        }
    });

    module.exports = router;