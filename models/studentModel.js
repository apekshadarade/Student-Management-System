const db = require('../config/db');

class Student {
    static async getAll(sort = 'id', order = 'ASC') {
        const validColumns = ['id', 'first_name', 'last_name', 'email', 'dob'];
        const validOrder = ['ASC', 'DESC'];

        if (!validColumns.includes(sort)) sort = 'id';
        if (!validOrder.includes(order.toUpperCase())) order = 'ASC';

        const [rows] = await db.execute(`SELECT * FROM students ORDER BY ${sort} ${order}`);
        return rows;
    }

    static async getById(id) {
        const [rows] = await db.execute('SELECT * FROM students WHERE id = ?', [id]);
        return rows[0];
    }

    static async create(student) {
        const { first_name, last_name, email, dob } = student;
        const [result] = await db.execute(
            'INSERT INTO students (first_name, last_name, email, dob) VALUES (?, ?, ?, ?)',
            [first_name, last_name, email, dob]
        );
        return result.insertId;
    }

    static async update(id, student) {
        const { first_name, last_name, email, dob } = student;
        const [result] = await db.execute(
            'UPDATE students SET first_name = ?, last_name = ?, email = ?, dob = ? WHERE id = ?',
            [first_name, last_name, email, dob, id]
        );
        return result.affectedRows;
    }

    static async delete(id) {
        const [result] = await db.execute('DELETE FROM students WHERE id = ?', [id]);
        return result.affectedRows;
    }

    static async search(query) {
        const searchTerm = `%${query}%`;
        const [rows] = await db.execute(
            'SELECT * FROM students WHERE first_name LIKE ? OR last_name LIKE ? OR email LIKE ?',
            [searchTerm, searchTerm, searchTerm]
        );
        return rows;
    }
}

module.exports = Student;
