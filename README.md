# Student Management System

A simple CRUD application for managing students using Node.js, Express, and MySQL.

## Prerequisites

- Node.js installed
- MySQL Server installed and running

## Setup

1.  **Configure Database**:
    - Open the `.env` file.
    - Update `DB_PASSWORD` with your MySQL root password.
    - Update other settings if necessary.

2.  **Initialize Database**:
    Run the setup script to create the database and tables:
    ```bash
    node setup-db.js
    ```

3.  **Start the Server**:
    ```bash
    node server.js
    ```

4.  **Open the Application**:
    Open your browser and navigate to:
    [http://localhost:3000](http://localhost:3000)

## Features

- **Add Student**: Click "Add Student" to open the form.
- **View Students**: See the list of all students.
- **Edit Student**: Click "Edit" on any student row.
- **Delete Student**: Click "Delete" to remove a student.
- **Search**: Type in the search box to filter by name or email.
- **Sort**: Click on table headers (ID, First Name, etc.) to sort the list.
