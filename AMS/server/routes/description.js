const express = require('express');
const router = express.Router();
const fetch = require('node-fetch');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

router.post('/generate', async (req, res) => {
    const { title } = req.body;

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'mistralai/mixtral-8x7b-instruct',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a helpful assistant that generates ultra-short product descriptions (4–5 words only). No punctuation. No full sentences.'
                    },
                    {
                        role: 'user',
                        content: `Give a very short product description (4–5 words max) for: ${title}`
                    }
                ],
                max_tokens: 15, // 4–5 words is ~12 tokens
                temperature: 0.7 // feel free to lower this if you want more predictable results
            })

        });

        const data = await response.json();
        const output = data.choices?.[0]?.message?.content || "No description generated.";
        res.json({ description: String(output) });
    } catch (err) {
        console.error('[ERROR]', err);
        res.status(500).json({ error: 'Failed to generate description' });
    }
});

module.exports = router;
