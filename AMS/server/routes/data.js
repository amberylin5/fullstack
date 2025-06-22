const express = require('express');
const router = express.Router();
const { Data } = require('../models');
const yup = require('yup');
const { Op } = require('sequelize');


router.post("/", async (req, res) => {
    let dataItem = req.body;
    //validate request body
    let validationSchema = yup.object({
        title: yup.string().trim().min(3).max(100).required(),
        description: yup.string().trim().min(3).max(500).required()
    });
    try {
        dataItem = await validationSchema.validate(dataItem, { abortEarly: false });
        //Process valid data
        let result = await Data.create(dataItem);
        res.json(result);
    }
    catch (err) {
        res.status(400).json({ errors: err.errors });
    }

});

router.get("/:id", async (req, res) => {
    const id = req.params.id;
    try {
        const item = await Data.findByPk(id);
        if (!item) {
            return res.status(404).json({ message: `Data with id ${id} not found.` });
        }
        res.json(item);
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