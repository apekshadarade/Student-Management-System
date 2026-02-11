const bcrypt = require('bcryptjs');
const db = require('./config/db');
require('dotenv').config();

async function seedAdmin() {
    try {
        const username = 'admin';
        const password = 'admin123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Check if admin already exists
        const [existing] = await db.execute('SELECT id FROM admins WHERE username = ?', [username]);
        if (existing.length > 0) {
            console.log('Admin user already exists. Skipping seed.');
            process.exit(0);
        }

        await db.execute(
            'INSERT INTO admins (username, password) VALUES (?, ?)',
            [username, hashedPassword]
        );

        console.log('Default admin user created successfully.');
        console.log('Username: admin');
        console.log('Password: admin123');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
}

seedAdmin();
