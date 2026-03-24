// Management
let tasks = [];
let currentFilter = 'all';
let searchQuery = '';

// category page
const pageCategory = document.body.dataset.pageCategory || 'all';

// DOM Elements
const form=document.getElementById('todo-form');
const input=document.getElementById('todo-input');
const categorySelect=document.getElementById('category-select');
const dueDateInput=document.getElementById('due-date-input');
const searchInput=document.getElementById('search-input');
const todoList=document.getElementById('todo-list');
const clearCompletedBtn=document.getElementById('clear-completed');
const filterButtons=document.querySelectorAll('.filter-btn');
const progressBar=document.getElementById('progress-bar');
const progressText=document.getElementById('progress-text');
const themeToggle=document.getElementById('theme-toggle');
const taskCount=document.getElementById('task-count');

// Initialize application
function init() {
    //1. Load tasks from localStorage
    const storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }

    //2. Initialize Theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon();

    //3. Set up event listeners
form.addEventListener('submit', addTask);
clearCompletedBtn.addEventListener('click', clearCompletedTasks);
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    renderTasks();
});

themeToggle.addEventListener('click', toggleTheme);

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

    //4. Initial render
    renderTasks();
}

// Theme Handling
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    themeToggle.innerHTML = isDark ? '<i class="fas fa-sun" style="color: #fbbf24;"></i>' : '<i class="fas fa-moon" style="color: #ffffff;"></i>';
}
// Persistence
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    updateStats();
}

// Get the actual list os tasks that belong to the current page
function getCurrentPageTasks() {
    if (pageCategory === 'all') return tasks;
    return tasks.filter(task => task.category === pageCategory);
}

// DOM Manipulation : Add a new task
function addTask(e) {
    e.preventDefault();
    const text = input.value.trim();
    if (text === '') return;

    // Use page category if on specific page, otherwise use selected category
    const category = pageCategory !== 'all' ? pageCategory : categorySelect.value;
    const newTask = {
        id: Date.now().toString(),
        text: text,
        category: category !== '' ? category : null,
        dueDate: dueDateInput.value || null,
        completed: false
    };

    tasks.unshift(newTask); //Add to top of list
    saveTasks();
    // Reset inputs
    input.value = '';
    dueDateInput.value = '';
    if (pageCategory === 'all') {
        categorySelect.value = '';
    }

    //Jump back to 'all' filter when adding new item
    document.querySelector('[data-filter="all"]').click();
}

// DOM Manipulation : Toggle completion status
function toggleTask(id) {
    let justCompleted = false;
    tasks = tasks.map(task => {
        if (task.id === id) {
            const newStatus = !task.completed;
            if (newStatus) justCompleted = true;
            return {...task, completed: newStatus};
        }
        return task;
    });
saveTasks();

// Smooth transistion
renderTasks();
if (justCompleted && typeof confetti === 'function') {
    confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#10b981', '#ec4899', '#f59e0b', ]
    });
}
}

// DOM Manipulation : Delete a task
function deleteTask(id, element) {
    element.style.animation = 'slideIn 0.3s ease reverse forwards';
    element.style.opacity = '0';
    element.style.transform = 'translateY(10px) scale(0.9)';

    setTimeout(() => {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }, 300);
}

// Clear all completed tasks for the current page
function clearCompletedTasks() {
    // To only clear completed tasks that belong to the current page
    const completedIdsToRemove = getCurrentPageTasks()
        .filter(t => t.completed)
        .map(t => t.id);

        tasks=tasks.filter(task => !completedIdsToRemove.includes(task.id));
    saveTasks();
    renderTasks();
}

// Calculate and update progress bar
function updateProgress() {
    const pageTasks = getCurrentPageTasks();
    const total = pageTasks.length;
    const completed = pageTasks.filter(task => task.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    progressBar.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}% Completed`;
}

// Update task count in footer
function updateStats() {
    const pageTasks = getCurrentPageTasks();
    const activeTasks = pageTasks.filter(task => !task.completed).length;
    taskCount.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} left`;
    updateProgress();
}

// Format Date Utility
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { month: 'short' , day: 'numeric' };
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date.toLocaleDateString(undefined, options);
}

function isOverdue(dateString) {
    if (!dateString) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateString);
    dueDate.setMinutes(dueDate.getMinutes() + dueDate.getTimezoneOffset());
    return dueDate < today;
}
    // Render tasks to the screen
    function renderTasks() {
      todoList.innerHTML = '';

      // Base tasks for current page length
        let pageTasks = getCurrentPageTasks();

        // Apply search filter and search
        let filteredTasks = pageTasks.filter(task => {
            // Search Filter
            const matchesSearch = task.text.toLowerCase().includes(searchQuery);

            // Status Filter
            if (currentFilter === 'pending') return matchesSearch && !task.completed;
            if (currentFilter === 'completed') return matchesSearch && task.completed;
            return matchesSearch;
        });

        // Handle empty state
        if (filteredTasks.length === 0) {
            let msgIcon = 'fa-clipboard-check';
            let message = ' You have no tasks here. Time to chill!';

            if (searchQuery) {
                msgIcon = 'fa-search';
                message = ' No completed tasks yet.';
                } else if (currentFilter === 'completed') {
                    msgIcon = 'fa-frown-open';
                    message = ' No completed tasks yet.';
                }

                todoList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas ${msgIcon}"></i><p>${message}</p>
                    </div>
                `;
                updateStats();
                return;
        }

        // Create DOM elements with staggered animations
        filteredTasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.id = `task-${task.id}`;
            li.className = `todo-item animate-fade-in-up ${task.completed ? 'completed' : ''}`;

            // Stagger animation based on index
            li.style.animationDelay = `${0.1 * Math.min(index, 10)}s`;
            li.style.animationFillMode = 'both';

            // Category styling
            const catClass = task.category ? `category-${task.category.toLowerCase()}` : 'category-none';

            // Date styling
            let dateHtml = '';
            if (task.dueDate) {
                const overdueClass = (!task.completed && isOverdue(task.dueDate)) ? 'overdue' : '';
                dateHtml = `<span class="tag-date ${overdueClass}"><i class="fas fa-calendar-alt"></i> ${formatDate(task.dueDate)}</span>`;
            }

            li.innerHTML = `
                <div class="todo-main" onclick="toggleTask('${task.id}')">
                    <div class="checkbox-container">
                        <i class="fas fa-check"></i>
                    </div>
                    <div class="todo-content">
                        <span class="todo-text">${escapeHtml(task.text)}</span>
                        <div class="todo-meta">
                            <span class="tag ${catClass}">${task.category || ''}</span>
                            ${dateHtml}
                        </div>
                    </div>
                </div>
                <button class="delete-btn" aria-label="Delete task">
                        <i class="fas fa-trash"></i>
                    </button>
            `;

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(task.id, li);
            });

            todoList.appendChild(li);
        }); 
        updateStats();
    }

    // Utility: Prevent XSS
    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Run init on load
    init();