import express from 'express';
import shortid from 'shortid';
import Url from '../models/urlModel.js';
import dotenv from 'dotenv';

dotenv.config();
const router = express.Router();

// Create short URL
router.post('/shorten', async (req, res) => {
    const { longUrl } = req.body;

    if (!longUrl) {
        return res.status(400).json({ message: 'Please provide a valid long URL' });
    }

    try {
        let url = await Url.findOne({ longUrl });

        if (url) {
            return res.json({
                longUrl: url.longUrl,
                shortUrl: `${process.env.BASE_URL}/${url.shortCode}`
            });
        } else {
            const shortCode = shortid.generate();
            const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

            url = new Url({ longUrl, shortCode });
            await url.save();

            res.json({ longUrl, shortUrl });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json('Server error');
    }
});

// Redirect to original URL and increment visit count
router.get('/:code', async (req, res) => {
    try {
        const url = await Url.findOne({ shortCode: req.params.code });

        if (url) {
            url.visitCount += 1;
            await url.save();
            return res.redirect(url.longUrl);
        } else {
            return res.status(404).json({ message: 'No URL found' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Admin route: list all URLs with stats
router.get('/admin/list', async (req, res) => {
    try {
        const urls = await Url.find({}, 'longUrl shortCode visitCount createdAt updatedAt').sort({ createdAt: -1 });
        res.json(urls);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

export default router;
