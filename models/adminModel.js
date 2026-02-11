const db = require('../config/db');

class Admin {
    static async findByUsername(username) {
        const [rows] = await db.execute('SELECT * FROM admins WHERE username = ?', [username]);
        return rows[0];
    }

    static async create(username, hashedPassword) {
        const [result] = await db.execute(
            'INSERT INTO admins (username, password) VALUES (?, ?)',
            [username, hashedPassword]
        );
        return result.insertId;
    }
}

module.exports = Admin;
