import os

html_template = """<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} - Modern To-Do List</title>
    <link rel="stylesheet" href="style.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.6.0/dist/confetti.browser.min.js"></script>
</head>
<body class="page-transition" data-page-category="{category}">
    <button id="theme-toggle" class="theme-btn hover-rotate" aria-label="Toggle Dark Mode">
        <i class="fas fa-moon"></i>
    </button>

    <div class="app-layout">
        <aside class="sidebar slide-in-left">
            <div class="sidebar-header">
                <h2><i class="fas fa-check-double bounce-icon"></i> TaskMaster</h2>
            </div>
            <nav class="sidebar-nav">
                <a href="index.html" class="nav-item {active_all}">
                    <i class="fas fa-inbox"></i> All Tasks
                </a>
                <div class="nav-section">Categories</div>
                <a href="personal.html" class="nav-item category-link {active_personal}" data-color="personal">
                    <span class="color-dot" style="background:var(--cat-personal)"></span> Personal
                </a>
                <a href="work.html" class="nav-item category-link {active_work}" data-color="work">
                    <span class="color-dot" style="background:var(--cat-work)"></span> Work
                </a>
                <a href="shopping.html" class="nav-item category-link {active_shopping}" data-color="shopping">
                    <span class="color-dot" style="background:var(--cat-shopping)"></span> Shopping
                </a>
                <a href="health.html" class="nav-item category-link {active_health}" data-color="health">
                    <span class="color-dot" style="background:var(--cat-health)"></span> Health
                </a>
            </nav>
        </aside>

        <main class="main-content">
            <div class="app-container">
                <header class="animate-fade-in-down">
                    <h1>{h1_title}</h1>
                    <p>{subtitle}</p>
                    
                    <div class="progress-container">
                        <div class="progress-bar" id="progress-bar"></div>
                    </div>
                    <p class="progress-text" id="progress-text">0% Completed</p>
                </header>

                <div class="search-box animate-fade-in-up" style="animation-delay: 0.1s;">
                    <i class="fas fa-search"></i>
                    <input type="text" id="search-input" placeholder="Search tasks...">
                </div>

                <form id="todo-form" class="animate-fade-in-up" style="animation-delay: 0.2s;">
                    <div class="input-row">
                        <div class="input-group">
                            <input type="text" id="todo-input" placeholder="What needs to be done?" autocomplete="off" required>
                        </div>
                        <button type="submit" id="add-btn" class="pulse-hover">
                            <i class="fas fa-plus"></i> Add
                        </button>
                    </div>
                    <div class="options-row" {hide_options}>
                        <select id="category-select" class="custom-select" {disable_category}>
                            <option value="">Category (Optional)</option>
                            <option value="Personal" {sel_personal}>Personal</option>
                            <option value="Work" {sel_work}>Work</option>
                            <option value="Shopping" {sel_shopping}>Shopping</option>
                            <option value="Health" {sel_health}>Health</option>
                        </select>
                        <input type="date" id="due-date-input" class="date-picker" title="Due Date (Optional)">
                    </div>
                </form>

                <div class="filters animate-fade-in-up" style="animation-delay: 0.3s;">
                    <button class="filter-btn active" data-filter="all">All</button>
                    <button class="filter-btn" data-filter="pending">Pending</button>
                    <button class="filter-btn" data-filter="completed">Completed</button>
                </div>

                <ul id="todo-list" class="animate-fade-in-up" style="animation-delay: 0.4s;">
                </ul>
                
                <div class="stats animate-fade-in-up" style="animation-delay: 0.5s;">
                    <span id="task-count">0 tasks</span>
                    <button id="clear-completed" class="hover-shake">Clear Completed</button>
                </div>
            </div>
        </main>
    </div>

    <script src="script.js"></script>
</body>
</html>
"""

pages = [
    {"file": "index.html", "category": "all", "title": "All Tasks", "h1_title": "All Tasks", "subtitle": "Stay organized, focused, and achieve more."},
    {"file": "personal.html", "category": "Personal", "title": "Personal", "h1_title": "Personal Tasks", "subtitle": "Your personal goals and errands."},
    {"file": "work.html", "category": "Work", "title": "Work", "h1_title": "Work Tasks", "subtitle": "Stay productive and get things done."},
    {"file": "shopping.html", "category": "Shopping", "title": "Shopping", "h1_title": "Shopping List", "subtitle": "Everything you need to buy."},
    {"file": "health.html", "category": "Health", "title": "Health", "h1_title": "Health & Fitness", "subtitle": "Take care of your body and mind."},
]

base_dir = r"C:\Users\user\OneDrive\Desktop\To-Do List"

for p in pages:
    cat = p["category"]
    content = html_template.format(
        title=p["title"],
        category=cat,
        h1_title=p["h1_title"],
        subtitle=p["subtitle"],
        active_all="active" if cat == "all" else "",
        active_personal="active" if cat == "Personal" else "",
        active_work="active" if cat == "Work" else "",
        active_shopping="active" if cat == "Shopping" else "",
        active_health="active" if cat == "Health" else "",
        hide_options="style='display:none;'" if cat != "all" else "",
        disable_category="disabled" if cat != "all" else "",
        sel_personal="selected" if cat == "Personal" else "",
        sel_work="selected" if cat == "Work" else "",
        sel_shopping="selected" if cat == "Shopping" else "",
        sel_health="selected" if cat == "Health" else "",
    )
    with open(os.path.join(base_dir, p["file"]), "w", encoding="utf-8") as f:
        f.write(content)
