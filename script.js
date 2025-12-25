// Language Definitions
const translations = {
    en: {
        title: "Smart To-Do List",
        placeholder: "Add a new task...",
        addBtn: "Add",
        filterAll: "All",
        filterCompleted: "Completed",
        filterPending: "Pending",
        empty: "No tasks found."
    },
    ar: {
        title: "قائمة المهام الذكية",
        placeholder: "أضف مهمة جديدة...",
        addBtn: "إضافة",
        filterAll: "الكل",
        filterCompleted: "مكتملة",
        filterPending: "قيد الانتظار",
        empty: "لا توجد مهام."
    },
    fr: {
        title: "Liste de Tâches",
        placeholder: "Ajouter une tâche...",
        addBtn: "Ajouter",
        filterAll: "Toutes",
        filterCompleted: "Terminées",
        filterPending: "En attente",
        empty: "Aucune tâche trouvée."
    }
};

// Application State
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentLang = localStorage.getItem('language') || 'en';
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const langSelector = document.getElementById('language-selector');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Set initial language
    langSelector.value = currentLang;
    setLanguage(currentLang);
    
    // Render initial tasks
    renderTasks();

    // Event Listeners
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });
});

// --- Core Functions ---

// Add new task
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.unshift(newTask); // Add to top
    saveTasks();
    renderTasks();
    taskInput.value = '';
    taskInput.focus();
}

// Delete task
function deleteTask(id) {
    if(confirm('Are you sure you want to delete this task?')) {
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if(taskElement) {
            taskElement.classList.add('deleting');
            setTimeout(() => {
                tasks = tasks.filter(task => task.id !== id);
                saveTasks();
                renderTasks();
            }, 300); // Wait for animation
        }
    }
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveTasks();
    renderTasks();
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newText = prompt("Update task:", task.text);
    if (newText !== null && newText.trim() !== "") {
        task.text = newText.trim();
        saveTasks();
        renderTasks();
    }
}

// Filter tasks
function filterTasks(filter) {
    currentFilter = filter;
    
    // Update active button state
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`filter-${filter}`).classList.add('active');

    renderTasks();
}

// Render tasks to DOM
function renderTasks() {
    taskList.innerHTML = '';
    
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'completed') return task.completed;
        if (currentFilter === 'pending') return !task.completed;
        return true;
    });

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);
            
            li.innerHTML = `
                <div class="task-content">
                    <div class="checkbox" onclick="toggleTask(${task.id})">
                        <i class="fas fa-check"></i>
                    </div>
                    <span class="task-text">${escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" onclick="editTask(${task.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteTask(${task.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }
}

// --- Helper Functions ---

// Save to LocalStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Change Language
function changeLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('language', lang);
    setLanguage(lang);
}

// Apply Language Settings
function setLanguage(lang) {
    const t = translations[lang];
    
    // Update Text Content
    document.getElementById('app-title').textContent = t.title;
    document.getElementById('task-input').placeholder = t.placeholder;
    document.getElementById('add-text').textContent = t.addBtn;
    document.getElementById('filter-all').textContent = t.filterAll;
    document.getElementById('filter-completed').textContent = t.filterCompleted;
    document.getElementById('filter-pending').textContent = t.filterPending;
    document.querySelector('#empty-state p').textContent = t.empty;

    // RTL/LTR Setup
    const body = document.body;
    if (lang === 'ar') {
        body.classList.add('rtl');
        document.documentElement.setAttribute('dir', 'rtl');
        document.documentElement.setAttribute('lang', 'ar');
    } else {
        body.classList.remove('rtl');
        document.documentElement.setAttribute('dir', 'ltr');
        document.documentElement.setAttribute('lang', lang);
    }
}

// Security: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}