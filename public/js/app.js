const apiUrl = '/api/students';
const studentTableBody = document.getElementById('studentTableBody');
const studentModal = document.getElementById('studentModal');
const studentForm = document.getElementById('studentForm');
const modalTitle = document.getElementById('modalTitle');
const addStudentBtn = document.getElementById('addStudentBtn');
const closeBtn = document.querySelector('.close');
const cancelBtn = document.getElementById('cancelBtn');
const searchInput = document.getElementById('searchInput');
let currentSort = { field: 'id', order: 'ASC' };

// Auth Check — redirect to login if not authenticated
async function checkAuth() {
    try {
        const response = await fetch('/api/auth/status');
        const data = await response.json();
        if (!data.loggedIn) {
            window.location.href = '/login.html';
            return;
        }
        // Update admin badge with username
        const adminUsername = document.getElementById('adminUsername');
        if (adminUsername) {
            adminUsername.textContent = data.username;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
        window.location.href = '/login.html';
    }
}

// Logout
async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', { method: 'POST' });
        if (response.ok) {
            window.location.href = '/login.html';
        }
    } catch (error) {
        console.error('Logout error:', error);
    }
}

// Load students on page load (after auth check)
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuth();
    fetchStudents();
});

// Event Listeners
addStudentBtn.addEventListener('click', () => openModal());
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
window.addEventListener('click', (e) => {
    if (e.target == studentModal) closeModal();
});
studentForm.addEventListener('submit', handleFormSubmit);
searchInput.addEventListener('input', (e) => {
    const query = e.target.value;
    fetchStudents(query);
});

// Sorting Headers
document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
        const field = th.dataset.sort;
        if (currentSort.field === field) {
            currentSort.order = currentSort.order === 'ASC' ? 'DESC' : 'ASC';
        } else {
            currentSort.field = field;
            currentSort.order = 'ASC';
        }
        fetchStudents(searchInput.value, currentSort.field, currentSort.order);
        updateSortIcons(th);
    });
    th.style.cursor = 'pointer';
});

function updateSortIcons(activeTh) {
    document.querySelectorAll('th').forEach(th => th.classList.remove('sort-asc', 'sort-desc'));
    activeTh.classList.add(currentSort.order === 'ASC' ? 'sort-asc' : 'sort-desc');
}

// Fetch Students (All, Search, or Sort)
async function fetchStudents(query = '', sort = 'id', order = 'ASC') {
    try {
        let url = `${apiUrl}?sort=${sort}&order=${order}`;
        if (query) {
            url = `${apiUrl}/search?q=${encodeURIComponent(query)}`;
        }
        const response = await fetch(url);

        if (response.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        const students = await response.json();
        renderStudents(students);
    } catch (error) {
        console.error('Error fetching students:', error);
    }
}

// Render Students Table
function renderStudents(students) {
    studentTableBody.innerHTML = '';

    if (students.length === 0) {
        studentTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No students found</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.first_name}</td>
            <td>${student.last_name}</td>
            <td>${student.email}</td>
            <td>${new Date(student.dob).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-primary" onclick="editStudent(${student.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        `;
        studentTableBody.appendChild(row);
    });
}

// Open Modal (Add or Edit)
async function openModal(id = null) {
    studentModal.style.display = 'block';
    if (id) {
        modalTitle.textContent = 'Edit Student';
        document.getElementById('studentId').value = id;
        try {
            const response = await fetch(`${apiUrl}/${id}`);
            const student = await response.json();

            document.getElementById('firstName').value = student.first_name;
            document.getElementById('lastName').value = student.last_name;
            document.getElementById('email').value = student.email;
            // Format Date for Input type=date (YYYY-MM-DD)
            const dob = new Date(student.dob).toISOString().split('T')[0];
            document.getElementById('dob').value = dob;
        } catch (error) {
            console.error('Error fetching student details:', error);
        }
    } else {
        modalTitle.textContent = 'Add Student';
        studentForm.reset();
        document.getElementById('studentId').value = '';
    }
}

function closeModal() {
    studentModal.style.display = 'none';
    studentForm.reset();
}

// Handle Form Submit (Create or Update)
async function handleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('studentId').value;
    const studentData = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        dob: document.getElementById('dob').value
    };

    try {
        let response;
        if (id) {
            // Update
            response = await fetch(`${apiUrl}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        } else {
            // Create
            response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        }

        if (response.status === 401) {
            window.location.href = '/login.html';
            return;
        }

        if (response.ok) {
            closeModal();
            fetchStudents();
        } else {
            const error = await response.json();
            alert(`Error: ${error.message}`);
        }
    } catch (error) {
        console.error('Error saving student:', error);
        alert('An error occurred while saving.');
    }
}

// Delete Student
async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        try {
            const response = await fetch(`${apiUrl}/${id}`, {
                method: 'DELETE'
            });

            if (response.status === 401) {
                window.location.href = '/login.html';
                return;
            }

            if (response.ok) {
                fetchStudents();
            } else {
                alert('Failed to delete student');
            }
        } catch (error) {
            console.error('Error deleting student:', error);
        }
    }
}

// Expose functions to global scope for inline onclick handlers
window.editStudent = openModal;
window.deleteStudent = deleteStudent;
window.handleLogout = handleLogout;
