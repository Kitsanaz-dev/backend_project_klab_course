const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const app = express();
const port = 4000;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./users.db');

db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL
        )
    `);
});

app.get('/users', (req, res) => {
    db.all("SELECT * FROM users", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.get('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id, 10);
  
    db.get(
      'SELECT * FROM users WHERE id = ?',
      [userId],
      (err, row) => {
        if (err) {
          console.error('DB fetch error:', err);
          return res.status(500).json({ error: err.message });
        }
        if (!row) {
          return res.status(404).json({ message: `User ${userId} not found` });
        }
        res.json(row);
      }
    );
  });
  

app.post('/users', (req, res) => {
    const { name, email } = req.body;
    db.run("INSERT INTO users (name, email) VALUES (?, ?)", [name, email], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: this.lastID, name, email });
    });
    console.log(`New user added: ${name}, ${email}`);
});

app.put('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);
    const { name, email } = req.body;

    // 1) Validate input
    if (!name && !email) {
        return res.status(400).json({ error: 'Provide name and/or email to update' });
    }

    // 2) Build the SET clause dynamically
    const fields = [];
    const values = [];
    if (name) {
        fields.push('name = ?');
        values.push(name);
    }
    if (email) {
        fields.push('email = ?');
        values.push(email);
    }
    values.push(userId); // for WHERE

    // 3) Run the UPDATE
    db.run(
        `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
        values,
        function (err) {
            if (err) {
                console.error('DB update error:', err);
                return res.status(500).json({ error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ message: `User ${userId} not found` });
            }
            console.log(`User ${userId} updated:`, { name, email });
            res.json({ message: `User ${userId} updated` });
        }
    );
});


app.delete('/users/:id', (req, res) => {
    const userId = parseInt(req.params.id);

    db.run(
        'DELETE FROM users WHERE id = ?',
        [userId],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (this.changes === 0) {
                // no row was deleted
                return res.status(404).json({ message: `User ${userId} not found` });
            }
            res.json({ message: `User ${userId} deleted` });
        }
    );
});


app.listen(port, () => {
    console.log(`Express server running at http://localhost:${port}`);
});