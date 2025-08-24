document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menu');
    const detail = document.getElementById('detail');
    const overlay = document.getElementById('overlay');
    const closeDetailBtn = document.getElementById('close-detail');
    const addBtn = document.querySelector('.add-list-btn');
    const taskCardsContainer = document.querySelector('.task-cards');
    const editForm = document.getElementById('edit-form');
    const editTitleInput = document.getElementById('edit-title');
    const editTimeInput = document.getElementById('edit-time');
    const editDescriptionInput = document.getElementById('edit-description');
    const editStatusSelect = document.getElementById('edit-status');
    const editPriorityDots = document.querySelectorAll('#edit-form .priority-dot');
    const detailTitle = document.getElementById('detail-title');
    const detailsView = document.getElementById('details-view');
    const descriptionView = document.getElementById('description-view');
    const activityView = document.getElementById('activity-view');
    const joinBtn = document.getElementById('join-btn');
    const descriptionText = document.getElementById('description-text');
    const detailStatusSelect = detailsView.querySelector('select');
    const sortIcon = document.getElementById('sort-icon');
    const sortOptions = document.getElementById('sort-options');
    const tabs = document.querySelectorAll('.tabs button');
    const deleteModal = document.getElementById('delete-modal');
    const deleteText = document.getElementById('delete-text');
    const confirmDelete = document.getElementById('confirm-delete');
    const cancelDelete = document.getElementById('cancel-delete');
    const nameModal = document.getElementById('name-modal');
    const nameInput = document.getElementById('name-input');
    const sidebarTasks = document.getElementById('sidebar-tasks');
    const searchInput = document.getElementById('search-input');
    const UI_TO_BACKEND_PRIORITY = { red: "high", orange: "medium", green: "low" };
    const BACKEND_TO_UI_PRIORITY = { high: "red", medium: "orange", low: "green" };

    let selectedTask = null;
    let selectedEditPriorityClass = null;
    let currentTab = 'All';
    let allTasks = [];

    const formatDateForUI = isoDate => new Date(isoDate).toLocaleString();

    const updateSidebarTasks = () => {
        if (!sidebarTasks) return;
        sidebarTasks.innerHTML = '';
        allTasks.forEach(task => {
            const displayStatus = task.completed ? 'Completed' : 'Active';
            if (currentTab === 'All' || displayStatus === currentTab) {
                const li = document.createElement('li');
                li.textContent = task.title;
                sidebarTasks.appendChild(li);
            }
        });
    };

    const closeDetail = () => {
        detail.style.display = overlay.style.display = 'none';
    };

    const selectEditPriority = priorityClass => {
        selectedEditPriorityClass = priorityClass;
        editPriorityDots.forEach(dot => {
            dot.classList.toggle('selected', dot.dataset.priority === priorityClass);
        });
    };

    const showPriorityInDetails = priorityClass => {
        const dots = detailsView.querySelectorAll('.priority-dot');
        dots.forEach(dot => {
            dot.style.display = dot.dataset.priority === priorityClass ? 'inline-block' : 'none';
        });
    };

    const filterTasks = status => {
        taskCardsContainer.querySelectorAll('.task-card').forEach(card => {
            const displayStatus = card.dataset.completed === 'true' ? 'Completed' : 'Active';
            card.style.display = (status === 'All' || displayStatus === status) ? 'block' : 'none';
        });
    };


    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase();

        taskCardsContainer.querySelectorAll('.task-card').forEach(card => {
            const title = card.querySelector('h4').textContent.toLowerCase();
            card.style.display = title.includes(query) ? 'block' : 'none';
        });

        if (sidebarTasks) {
            sidebarTasks.querySelectorAll('li').forEach(li => {
                li.style.display = li.textContent.toLowerCase().includes(query) ? 'list-item' : 'none';
            });
        }
    });

    const addStarFunctionality = card => {
        let star = card.querySelector('.status-star');
        if (!star) {
            star = document.createElement('span');
            star.className = 'status-star';
            const priorityDot = card.querySelector('.status-dot');
            if (priorityDot) priorityDot.parentNode.insertBefore(star, priorityDot);
            else card.querySelector('.task-footer').appendChild(star);

            star.addEventListener('click', e => {
                e.stopPropagation();
                const newCompleted = card.dataset.completed !== 'true';
                card.dataset.completed = newCompleted ? 'true' : 'false';
                star.classList.toggle('active', !newCompleted);

                const index = allTasks.findIndex(t => t._id === card.dataset.id);
                if (index !== -1) allTasks[index].completed = newCompleted;


            });
        }
        star.classList.toggle('active', card.dataset.completed !== 'true');
    };

    const populateEditForm = () => {
        if (!selectedTask) return;
        const completed = selectedTask.dataset.completed === 'true';
        const priority = selectedTask.querySelector('.status-dot')?.dataset.priority || 'low';
        editTitleInput.value = selectedTask.querySelector('h4').textContent;
        editTimeInput.value = selectedTask.querySelector('.task-footer span')?.textContent || '';
        editDescriptionInput.value = selectedTask.querySelector('p')?.textContent || '';
        editStatusSelect.value = completed ? 'Completed' : 'Active';
        selectEditPriority(priority);
    };


    const savedName = localStorage.getItem('userName');

    if (savedName) {
        document.querySelector('.logo h1').textContent = `Hello, ${savedName}!`;
    } else {
        nameModal.style.display = 'flex';
        nameInput.focus();

        nameInput.addEventListener('keydown', e => {
            if (e.key === 'Enter' && nameInput.value.trim()) {
                e.preventDefault();
                const name = nameInput.value.trim();
                localStorage.setItem('userName', name);
                document.querySelector('.logo h1').textContent = `Hello, ${name}!`;
                nameModal.style.display = 'none';
            }
        });
    }


    editPriorityDots.forEach(dot => {
        dot.addEventListener('click', () => selectEditPriority(dot.dataset.priority));
    });

    closeDetailBtn.addEventListener('click', closeDetail);
    overlay.addEventListener('click', closeDetail);

    editStatusSelect.addEventListener('change', () => {
        if (!selectedTask) return;
        const completed = editStatusSelect.value === 'Completed';
        selectedTask.dataset.completed = completed;

        const star = selectedTask.querySelector('.status-star');
        if (star) star.classList.toggle('active', !completed);

        const index = allTasks.findIndex(t => t._id === selectedTask.dataset.id);
        if (index !== -1) allTasks[index].completed = completed;

        updateTaskBackend(selectedTask);
        filterTasks(currentTab);
        updateSidebarTasks();
    });

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const text = tab.textContent.toLowerCase();
            currentTab = text.includes('all') ? 'All' :
                text.includes('active') ? 'Active' :
                    text.includes('completed') ? 'Completed' : 'All';

            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            filterTasks(currentTab);
            updateSidebarTasks();
        });
    });

    taskCardsContainer.addEventListener('click', e => {
        const card = e.target.closest('.task-card');
        if (!card) return;

        if (e.target.type === 'checkbox') {
            setTimeout(() => {
                const completed = e.target.checked;
                card.dataset.completed = completed;

                const star = card.querySelector('.status-star');
                if (star) star.classList.toggle('active', !completed);

                const index = allTasks.findIndex(t => t._id === card.dataset.id);
                if (index !== -1) allTasks[index].completed = completed;

                updateTaskBackend(card);
                filterTasks(currentTab);
                updateSidebarTasks();
            }, 200);
            return;
        }

        if (e.target.classList.contains('more-options')) {
            e.stopPropagation();
            selectedTask = card;
            const rect = e.target.getBoundingClientRect();
            menu.style.top = `${rect.bottom + window.scrollY}px`;
            menu.style.left = `${rect.left + window.scrollX}px`;
            menu.style.display = 'block';
            detail.style.display = overlay.style.display = 'none';
        }
    });

    document.body.addEventListener('click', () => {
        menu.style.display = 'none';
        sortOptions.style.display = 'none';
    });

    menu.querySelectorAll('.menu-btn').forEach(button => {
        button.addEventListener('click', e => {
            e.stopPropagation();
            if (!selectedTask) return;
            const taskName = selectedTask.querySelector('h4').textContent;
            const action = button.dataset.action;
            menu.style.display = 'none';

            if (action === 'delete') {
                deleteText.textContent = `Delete "${taskName}"?`;
                deleteModal.style.display = 'flex';
                return;
            }

            detail.style.display = overlay.style.display = 'block';

            if (action === 'edit') {
                detailTitle.textContent = `Edit "${taskName}"`;
                [detailsView, descriptionView, activityView, joinBtn].forEach(el => el.style.display = 'none');
                editForm.style.display = 'block';
                populateEditForm();
            }

            if (action === 'details') {
                detailTitle.textContent = taskName;
                [detailsView].forEach(el => el.style.display = 'flex');
                [descriptionView, activityView, joinBtn].forEach(el => el.style.display = 'block');
                editForm.style.display = 'none';
                const priority = selectedTask.querySelector('.status-dot')?.dataset.priority || 'low';
                showPriorityInDetails(priority);
                descriptionText.textContent = selectedTask.querySelector('p')?.textContent || '';
                detailStatusSelect.value = selectedTask.dataset.completed === 'true' ? 'Completed' : 'Active';
            }
        });
    });


    confirmDelete.addEventListener('click', () => {
        if (selectedTask) {
            const id = selectedTask.dataset.id;
            deleteTaskBackend(selectedTask);
            selectedTask.remove();

            allTasks = allTasks.filter(task => task._id !== id);
            updateSidebarTasks();
        }
        selectedTask = null;
        deleteModal.style.display = 'none';
        closeDetail();
    });

    cancelDelete.addEventListener('click', () => deleteModal.style.display = 'none');

    addBtn.addEventListener('click', () => {
        selectedTask = null;
        editTitleInput.value = '';
        editTimeInput.value = '';
        editDescriptionInput.value = '';
        editStatusSelect.value = 'Active';
        selectEditPriority(null);
        detailTitle.textContent = 'Add New Task';
        detail.style.display = overlay.style.display = 'block';
        [detailsView, descriptionView, activityView, joinBtn].forEach(el => el.style.display = 'none');
        editForm.style.display = 'block';
    });

    const API_BASE = 'http://localhost:3000/api/tasks';

    const createTaskBackend = taskData =>
        fetch(API_BASE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        }).then(res => res.json());

    const updateTaskBackend = (card, taskData) => {
        const id = card.dataset.id;
        if (!id) return;
        const payload = taskData || {
            title: card.querySelector('h4').textContent,
            description: card.querySelector('p')?.textContent || '',
            deadline: new Date(card.querySelector('.task-footer span')?.textContent || Date.now()).toISOString(),
            priority: UI_TO_BACKEND_PRIORITY[card.querySelector('.status-dot')?.dataset.priority] || "low",
            completed: card.dataset.completed === 'true'
        };
        return fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(res => res.json());
    };

    const deleteTaskBackend = card => {
        const id = card.dataset.id;
        if (!id) return;
        fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
    };

    const addTaskCard = task => {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.dataset.completed = task.completed;
        card.dataset.id = task._id;
        card.dataset.deadline = task.deadline;
        const uiPriority = BACKEND_TO_UI_PRIORITY[task.priority] || "green";
        card.innerHTML = `
        <div class="task-header">
            <input type="checkbox" ${task.completed ? 'checked' : ''} />
            <h4>${task.title}</h4>
            <span class="more-button">
                <button class="more-options">...</button>
            </span>
        </div>
        <p>${task.description}</p>
        <div class="task-footer">
            <span>${formatDateForUI(task.deadline)}</span>
            <span class="status-dot ${uiPriority}" data-priority="${task.priority}"></span>
        </div>
    `;
        taskCardsContainer.appendChild(card);
        addStarFunctionality(card);
        updateReminders();
    };


    const updateTaskCard = task => {
        const card = taskCardsContainer.querySelector(`.task-card[data-id="${task._id}"]`);
        if (!card) return;
        const uiPriority = BACKEND_TO_UI_PRIORITY[task.priority] || "green";
        card.querySelector('h4').textContent = task.title;
        card.querySelector('p').textContent = task.description;
        card.querySelector('.task-footer span').textContent = formatDateForUI(task.deadline);
        const statusDot = card.querySelector('.status-dot');
        statusDot.className = `status-dot ${uiPriority}`;
        statusDot.dataset.priority = task.priority;
        card.dataset.completed = task.completed;
        card.dataset.deadline = task.deadline;
        const checkbox = card.querySelector('input[type="checkbox"]');
        if (checkbox) checkbox.checked = task.completed;
        addStarFunctionality(card);
    };

    editForm.addEventListener('submit', e => {
        e.preventDefault();
        const title = editTitleInput.value.trim();
        if (!title) return;
        const desc = editDescriptionInput.value.trim();
        const time = editTimeInput.value.trim();
        const completed = editStatusSelect.value === 'Completed';
        const priority = UI_TO_BACKEND_PRIORITY[selectedEditPriorityClass || "green"];
        const deadline = time && !isNaN(Date.parse(time))
            ? new Date(time).toISOString()
            : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        const taskData = { title, description: desc, deadline, priority, completed };

        if (!selectedTask) {
            createTaskBackend(taskData).then(newTask => {
                allTasks.push(newTask);
                addTaskCard(newTask);
                updateSidebarTasks();
                filterTasks(currentTab);
            });
        } else {
            updateTaskBackend(selectedTask, taskData).then(updatedTask => {
                const index = allTasks.findIndex(t => t._id === updatedTask._id);
                if (index !== -1) allTasks[index] = updatedTask;
                updateTaskCard(updatedTask);
                updateSidebarTasks();
                filterTasks(currentTab);
                updateReminders();

            });
        }

        closeDetail();
    });
    const updateReminders = () => {
        const now = new Date();

        document.querySelectorAll('.task-card').forEach(card => {
            const deadlineStr = card.dataset.deadline;
            if (!deadlineStr) return;

            const deadline = new Date(deadlineStr);
            const diffHrs = (deadline - now) / (1000 * 60 * 60);

            card.classList.remove('reminder-12h', 'reminder-1h');

            if (diffHrs <= 1 && diffHrs > 0) {
                card.classList.add('reminder-1h');
                void card.offsetWidth;
            } else if (diffHrs <= 12 && diffHrs > 1) {
                card.classList.add('reminder-12h');
                void card.offsetWidth;
            }
        });
    };

    if (sortIcon && sortOptions) {
        sortIcon.addEventListener('click', e => {
            e.stopPropagation();
            const rect = sortIcon.getBoundingClientRect();
            sortOptions.style.top = `${rect.bottom + window.scrollY}px`;
            sortOptions.style.left = `${rect.left + window.scrollX}px`;
            sortOptions.style.display = sortOptions.style.display === 'block' ? 'none' : 'block';
        });
        sortOptions.querySelectorAll('div').forEach(option => {
            option.addEventListener('click', e => {
                e.stopPropagation();
                const value = option.dataset.value;
                const cards = Array.from(taskCardsContainer.querySelectorAll('.task-card'));
                cards.sort((a, b) => {
                    if (value === 'time-asc' || value === 'time-desc') {
                        const timeA = a.querySelector('.task-footer span')?.textContent || '';
                        const timeB = b.querySelector('.task-footer span')?.textContent || '';
                        return value === 'time-asc' ? timeA.localeCompare(timeB) : timeB.localeCompare(timeA);
                    }
                    if (value === 'priority') {
                        const priorityMap = { red: 3, orange: 2, green: 1 };
                        const prioA = Array.from(a.querySelector('.status-dot').classList).find(c => priorityMap[c]) || 'green';
                        const prioB = Array.from(b.querySelector('.status-dot').classList).find(c => priorityMap[c]) || 'green';
                        return priorityMap[prioB] - priorityMap[prioA];
                    }
                    if (value === 'title') {
                        const titleA = a.querySelector('h4').textContent.toLowerCase();
                        const titleB = b.querySelector('h4').textContent.toLowerCase();
                        return titleA.localeCompare(titleB);
                    }
                });
                cards.forEach(card => taskCardsContainer.appendChild(card));
                sortOptions.style.display = 'none';
            });
        });
    }

    fetch(API_BASE)
        .then(res => res.json())
        .then(tasks => {
            allTasks = tasks;
            tasks.forEach(task => addTaskCard(task));
            updateSidebarTasks();
            currentTab = 'All';
            tabs.forEach(t => t.classList.remove('active'));
            const allTab = document.querySelector('.tabs .all');
            if (allTab) allTab.classList.add('active');
            filterTasks(currentTab);
            updateReminders();

            setInterval(updateReminders, 5 * 60 * 1000);

        })
        .catch(console.error);
});
