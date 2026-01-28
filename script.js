let currentUser = '';
let tasks = JSON.parse(localStorage.getItem('tasks')) || {};
let currentFilter = 'all';
let editingTaskId = null;

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('taskInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });
});

function login() {
    const username = document.getElementById('usernameInput').value.trim();
    if (username === '') {
        alert('Please enter a name!');
        return;
    }
    currentUser = username;
    tasks[currentUser] = tasks[currentUser] || [];
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('appSection').style.display = 'block';
    document.getElementById('userInfo').textContent = `Welcome, ${username}!`;
    updateTaskList();
}

function logout() {
    currentUser = '';
    editingTaskId = null;
    document.getElementById('appSection').style.display = 'none';
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('usernameInput').value = '';
    document.getElementById('taskInput').value = '';
}

function addTask() {
    const taskText = document.getElementById('taskInput').value.trim();
    if (taskText === '' || !currentUser) return;

    const newTask = {
        id: Date.now(),
        text: taskText,
        completed: false,
        createdAt: new Date().toLocaleString()
    };

    tasks[currentUser].push(newTask);
    saveTasks();
    document.getElementById('taskInput').value = '';
    updateTaskList();
}

function toggleTask(id) {
    if (!currentUser) return;
    const task = tasks[currentUser].find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        updateTaskList();
    }
}

function editTask(id) {
    if (!currentUser || editingTaskId === id) return;
    
    if (editingTaskId !== null) {
        cancelEdit();
    }
    
    editingTaskId = id;
    updateTaskList();
}

function saveEdit(id, newText) {
    if (!currentUser) return;
    const task = tasks[currentUser].find(t => t.id === id);
    if (task && newText.trim() !== '') {
        task.text = newText.trim();
        saveTasks();
        updateTaskList();
    }
}

function cancelEdit() {
    editingTaskId = null;
    updateTaskList();
}

function deleteTask(id) {
    if (!currentUser) return;
    if (confirm('Are you sure you want to delete this task?')) {
        tasks[currentUser] = tasks[currentUser].filter(t => t.id !== id);
        saveTasks();
        updateTaskList();
    }
}

function filterTasks(filter) {
    currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    updateTaskList();
}

function updateTaskList() {
    if (!currentUser) return;

    const taskList = document.getElementById('taskList');
    const filteredTasks = tasks[currentUser].filter(task => {
        switch(currentFilter) {
            case 'pending': return !task.completed;
            case 'completed': return task.completed;
            default: return true;
        }
    });

    taskList.innerHTML = filteredTasks.map(task => {
        let taskContent = '';
        if (editingTaskId === task.id) {
            taskContent = `
                <input type="text" class="edit-input" value="${task.text}" data-task-id="${task.id}" 
                       onkeypress="handleEditKey(event, ${task.id})" onblur="saveEdit(${task.id}, this.value)">
            `;
        } else {
            taskContent = `<span class="task-text">${task.text}</span>`;
        }

        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" 
                       ${task.completed ? 'checked' : ''} 
                       onchange="toggleTask(${task.id})">
                ${taskContent}
                <div class="task-actions">
                    <button class="edit-btn" onclick="editTask(${task.id})">Edit</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </li>
        `;
    }).join('');

    updateStats();
}

function handleEditKey(event, id) {
    if (event.key === 'Enter') {
        const input = event.target;
        saveEdit(id, input.value);
    } else if (event.key === 'Escape') {
        cancelEdit();
    }
}

function updateStats() {
    if (!currentUser) return;
    
    const total = tasks[currentUser].length;
    const completed = tasks[currentUser].filter(t => t.completed).length;
    const pending = total - completed;

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('completedTasks').textContent = completed;
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}
