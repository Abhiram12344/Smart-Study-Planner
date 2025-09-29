// State Management
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskNameInput = document.getElementById('taskName');
const taskSubjectInput = document.getElementById('taskSubject');
const taskDeadlineInput = document.getElementById('taskDeadline');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const filterButtons = document.querySelectorAll('.filter-btn');
const progressBar = document.getElementById('progressBar');
const progressPercentage = document.getElementById('progressPercentage');
const progressText = document.getElementById('progressText');
const urgentReminders = document.getElementById('urgentReminders');
const urgentTasksList = document.getElementById('urgentTasksList');

// Initialize App
function init() {
    loadTasks();
    renderTasks();
    updateProgress();
    updateUrgentReminders();
    setupEventListeners();
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('studyTasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('studyTasks', JSON.stringify(tasks));
}

// Setup Event Listeners
function setupEventListeners() {
    addTaskBtn.addEventListener('click', addTask);
    taskNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderTasks();
        });
    });
}

// Add New Task
function addTask() {
    const name = taskNameInput.value.trim();
    const subject = taskSubjectInput.value;
    const deadline = taskDeadlineInput.value;

    if (!name || !subject || !deadline) {
        alert('Please fill in all fields');
        return;
    }

    const newTask = {
        id: Date.now(),
        name,
        subject,
        deadline,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    saveTasks();
    
    // Clear inputs
    taskNameInput.value = '';
    taskSubjectInput.value = '';
    taskDeadlineInput.value = '';

    renderTasks();
    updateProgress();
    updateUrgentReminders();
}

// Toggle Task Completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateProgress();
        updateUrgentReminders();
    }
}

// Delete Task
function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateProgress();
        updateUrgentReminders();
    }
}

// Calculate Days Until Deadline
function getDaysUntil(deadline) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(deadline);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
    return diff;
}

// Get Urgency Class
function getUrgencyClass(deadline, completed) {
    if (completed) return 'completed';
    const days = getDaysUntil(deadline);
    if (days < 0) return 'overdue';
    if (days <= 3) return 'urgent';
    if (days <= 7) return 'upcoming';
    return 'normal';
}

// Get Subject Class
function getSubjectClass(subject) {
    return `subject-${subject.toLowerCase()}`;
}

// Filter Tasks
function getFilteredTasks() {
    switch (currentFilter) {
        case 'completed':
            return tasks.filter(t => t.completed);
        case 'pending':
            return tasks.filter(t => !t.completed);
        case 'urgent':
            return tasks.filter(t => !t.completed && getDaysUntil(t.deadline) <= 3);
        default:
            return tasks;
    }
}

// Render Tasks
function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
                <p>No tasks yet. Add your first study goal!</p>
            </div>
        `;
        return;
    }

    // Sort by deadline
    const sortedTasks = [...filteredTasks].sort((a, b) => 
        new Date(a.deadline) - new Date(b.deadline)
    );

    tasksList.innerHTML = sortedTasks.map(task => {
        const daysLeft = getDaysUntil(task.deadline);
        const urgencyClass = getUrgencyClass(task.deadline, task.completed);
        const subjectClass = getSubjectClass(task.subject);
        
        let daysText = '';
        let daysClass = '';
        if (!task.completed) {
            if (daysLeft === 0) {
                daysText = 'Due today';
                daysClass = 'days-urgent';
            } else if (daysLeft < 0) {
                daysText = `${Math.abs(daysLeft)} days overdue`;
                daysClass = 'days-overdue';
            } else {
                daysText = `${daysLeft} days left`;
                daysClass = daysLeft <= 3 ? 'days-urgent' : 'days-normal';
            }
        }

        return `
            <div class="task-item ${urgencyClass}">
                <div class="task-content">
                    <input 
                        type="checkbox" 
                        class="task-checkbox" 
                        ${task.completed ? 'checked' : ''} 
                        onchange="toggleTask(${task.id})"
                    />
                    <div class="task-details">
                        <h3 class="task-name ${task.completed ? 'completed' : ''}">${task.name}</h3>
                        <div class="task-meta">
                            <span class="task-subject ${subjectClass}">${task.subject}</span>
                            <span class="task-deadline">Due: ${new Date(task.deadline).toLocaleDateString()}</span>
                            ${daysText ? `<span class="task-days-left ${daysClass}">${daysText}</span>` : ''}
                        </div>
                    </div>
                    <button class="task-delete" onclick="deleteTask(${task.id})">
                        <svg class="delete-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

// Update Progress Bar
function updateProgress() {
    const completedCount = tasks.filter(t => t.completed).length;
    const totalCount = tasks.length;
    const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    progressBar.style.width = `${percentage}%`;
    progressPercentage.textContent = `${percentage}%`;
    progressText.textContent = `${completedCount} of ${totalCount} tasks completed`;
}

// Update Urgent Reminders
function updateUrgentReminders() {
    const urgentTasks = tasks.filter(t => !t.completed && getDaysUntil(t.deadline) <= 3);
    
    if (urgentTasks.length === 0) {
        urgentReminders.classList.add('hidden');
        return;
    }

    urgentReminders.classList.remove('hidden');
    urgentTasksList.innerHTML = urgentTasks.map(task => {
        const days = getDaysUntil(task.deadline);
        let timeText = '';
        if (days === 0) {
            timeText = 'Due today!';
        } else if (days < 0) {
            timeText = 'Overdue!';
        } else {
            timeText = `${days} day${days === 1 ? '' : 's'} left`;
        }

        return `
            <div class="urgent-task-item">
                <span class="urgent-task-name">${task.name}</span>
                <span class="urgent-task-time">(${timeText})</span>
            </div>
        `;
    }).join('');
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);