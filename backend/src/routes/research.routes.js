// Taruh di: backend/src/routes/research.routes.js
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

const TYPES = ['Journal Article', 'Conference Paper', 'Final Project', 'Research Report', 'Other'];

function parseList(value) {
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function cleanList(list) {
    return (Array.isArray(list) ? list : [])
        .map((v) => (typeof v === 'string' ? v.trim() : ''))
        .filter(Boolean)
        .slice(0, 50);
}

function serialize(r) {
    return {
        id: r.id,
        title: r.title,
        abstract: r.abstract,
        type: r.type,
        field: r.field,
        year: r.year,
        lecturers: parseList(r.lecturers),
        students: parseList(r.students),
        keywords: parseList(r.keywords),
        link: r.link || '',
    };
}

// Hanya ambil field yang diizinkan (bukan langsung req.body)
function readBody(body) {
    const link = typeof body.link === 'string' ? body.link.trim() : '';
    return {
        title: (body.title || '').trim(),
        abstract: (body.abstract || '').trim(),
        type: (body.type || '').trim(),
        field: (body.field || '').trim(),
        year: parseInt(body.year, 10),
        lecturers: JSON.stringify(cleanList(body.lecturers)),
        students: JSON.stringify(cleanList(body.students)),
        keywords: JSON.stringify(cleanList(body.keywords)),
        link: link || null,
    };
}

function validate(data) {
    if (!data.title || !data.abstract || !data.field) {
        return 'Title, abstract, and research field are required';
    }
    if (data.title.length > 250) return 'Title must be 250 characters or fewer';
    if (data.abstract.length > 3000) return 'Abstract must be 3000 characters or fewer';
    if (!TYPES.includes(data.type)) return `Type must be one of: ${TYPES.join(', ')}`;
    if (Number.isNaN(data.year) || data.year < 1990 || data.year > 2100) {
        return 'Year must be between 1990 and 2100';
    }
    // Hanya http(s): mencegah tautan berbahaya seperti javascript:
    if (data.link && !/^https?:\/\//i.test(data.link)) {
        return 'Link must start with http:// or https://';
    }
    return null;
}

// ---------- Publik ----------
router.get('/', async (req, res) => {
    try {
        const items = await prisma.research.findMany({
            orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
        });
        res.json(items.map(serialize));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const item = await prisma.research.findUnique({ where: { id: req.params.id } });
        if (!item) return res.status(404).json({ message: 'Research not found' });
        res.json(serialize(item));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ---------- Hanya ADMIN ----------
router.post('/', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
    try {
        const data = readBody(req.body);
        const problem = validate(data);
        if (problem) return res.status(400).json({ message: problem });

        const created = await prisma.research.create({ data });
        res.status(201).json(serialize(created));
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/:id', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
    try {
        const data = readBody(req.body);
        const problem = validate(data);
        if (problem) return res.status(400).json({ message: problem });

        const updated = await prisma.research.update({ where: { id: req.params.id }, data });
        res.json(serialize(updated));
    } catch (error) {
        if (error.code === 'P2025') return res.status(404).json({ message: 'Research not found' });
        res.status(400).json({ error: error.message });
    }
});

router.delete('/:id', authenticateToken, authorizeRoles('ADMIN'), async (req, res) => {
    try {
        await prisma.research.delete({ where: { id: req.params.id } });
        res.json({ message: 'Research deleted' });
    } catch (error) {
        if (error.code === 'P2025') return res.status(404).json({ message: 'Research not found' });
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
