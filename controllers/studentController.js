const Student = require('../models/studentModel');

exports.getAllStudents = async (req, res) => {
    try {
        const { sort, order } = req.query;
        const students = await Student.getAll(sort, order);
        res.json(students);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.getById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createStudent = async (req, res) => {
    try {
        const { first_name, last_name, email, dob } = req.body;
        // Basic Validation
        if (!first_name || !last_name || !email || !dob) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const newStudentId = await Student.create({ first_name, last_name, email, dob });
        res.status(201).json({ id: newStudentId, first_name, last_name, email, dob });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const { first_name, last_name, email, dob } = req.body;
        if (!first_name || !last_name || !email || !dob) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        const affectedRows = await Student.update(req.params.id, { first_name, last_name, email, dob });
        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const affectedRows = await Student.delete(req.params.id);
        if (affectedRows === 0) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json({ message: 'Student deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.searchStudents = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return exports.getAllStudents(req, res);
        }
        const students = await Student.search(q);
        res.json(students);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
