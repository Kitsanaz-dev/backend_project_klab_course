const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());
app.use(morgan('combined'));
const db = new sqlite3.Database('./menus.db');

db.run(`
    CREATE TABLE IF NOT EXISTS menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    price TEXT NOT NULL
    )
`);

app.get('/menus', (req, res) => {
    db.all('SELECT * FROM menus', [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/menus', (req, res) => {
    const { name, type, price } = req.body;
    db.run(
        'INSERT INTO menus (name, type, price) VALUES (?, ?, ?)',
        [name, type, price],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ id: this.lastID, name, type, price });
        }
    );
});

app.put('/menus/:id', (req, res) => {
    const { name, type, price } = req.body;
    const { id } = req.params;
    db.run(
        'UPDATE menus SET name = ?, type = ?, price = ? WHERE id = ?',
        [name, type, price, id],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
            res.json({ updated: this.changes, id });
        }
    );
});

app.delete('/menus/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM menus WHERE id = ?', [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
        res.json({ deleted: this.changes, id });
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});