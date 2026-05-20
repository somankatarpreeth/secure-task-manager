// Global State Management
let currentUser = null;
let currentTasks = [];
let paginationState = { page: 1, limit: 6, totalPages: 1 };
let sortOrderState = 'desc'; // Default descending
let searchDebounceTimeout = null;

// DOM Elements
const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const loginCard = document.getElementById('loginCard');
const registerCard = document.getElementById('registerCard');
const adminConsole = document.getElementById('adminConsole');

// Auth Form Inputs
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const logoutBtn = document.getElementById('logoutBtn');

// Task Form Inputs
const taskForm = document.getElementById('taskForm');
const taskIdField = document.getElementById('taskIdField');
const taskTitle = document.getElementById('taskTitle');
const taskDesc = document.getElementById('taskDesc');
const taskStatus = document.getElementById('taskStatus');
const taskPriority = document.getElementById('taskPriority');
const taskDueDate = document.getElementById('taskDueDate');

// Search & Filtering Controls
const taskSearch = document.getElementById('taskSearch');
const filterStatus = document.getElementById('filterStatus');
const filterPriority = document.getElementById('filterPriority');
const sortField = document.getElementById('sortField');
const toggleSortOrderBtn = document.getElementById('toggleSortOrderBtn');
const sortOrderIcon = document.getElementById('sortOrderIcon');

// Pagination Buttons
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');

// Modal Toggles
const openCreateTaskModalBtn = document.getElementById('openCreateTaskModalBtn');
const closeTaskModalBtn = document.getElementById('closeTaskModalBtn');
const cancelTaskFormBtn = document.getElementById('cancelTaskFormBtn');

/**
 * Bootstraps the application shell, verifying session token presence
 */
function initApp() {
  const token = localStorage.getItem('synctask_token');
  const userJson = localStorage.getItem('synctask_user');

  if (token && userJson) {
    currentUser = JSON.parse(userJson);
    showDashboardView();
  } else {
    showAuthView();
  }

  // Set default due date in task modal to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  taskDueDate.value = tomorrow.toISOString().split('T')[0];
}

/**
 * Renders the Auth View (Login and registration cards)
 */
function showAuthView() {
  currentUser = null;
  authView.classList.add('active');
  dashboardView.classList.remove('active');
  ui.updateHeaderUser(null);
  adminConsole.style.display = 'none';
}

/**
 * Renders the Authenticated Dashboard Dashboard View
 */
function showDashboardView() {
  authView.classList.remove('active');
  dashboardView.classList.add('active');
  ui.updateHeaderUser(currentUser);

  // Toggle Admin panel display
  if (currentUser && currentUser.role === 'admin') {
    adminConsole.style.display = 'block';
  } else {
    adminConsole.style.display = 'none';
  }

  // Load metrics and tasks
  paginationState.page = 1;
  loadMetrics();
  loadTasks();
}

/**
 * Fetches and calculates live global progress stats for the user
 */
async function loadMetrics() {
  try {
    // Fetch all tasks without page limits to compile completely accurate dashboard metrics
    const res = await apiClient.get('/tasks', { limit: 10000 });
    const allTasks = res.tasks || [];

    const stats = {
      total: allTasks.length,
      pending: allTasks.filter(t => t.status === 'pending').length,
      progress: allTasks.filter(t => t.status === 'in_progress').length,
      completed: allTasks.filter(t => t.status === 'completed').length
    };

    ui.updateMetrics(stats);
  } catch (error) {
    console.error('[App] Failed to compile metrics:', error);
  }
}

/**
 * Loads tasks with filtering, searching, pagination, and sorting
 */
async function loadTasks() {
  const listContainer = document.getElementById('tasksListContainer');
  if (listContainer) {
    listContainer.innerHTML = '<div class="page-loader"><div class="spinner"></div></div>';
  }

  try {
    const params = {
      search: taskSearch.value,
      status: filterStatus.value,
      priority: filterPriority.value,
      sortBy: sortField.value,
      sortOrder: sortOrderState,
      page: paginationState.page,
      limit: paginationState.limit
    };

    const result = await apiClient.get('/tasks', params);
    currentTasks = result.tasks || [];
    paginationState.totalPages = result.pagination.totalPages || 1;

    // Render elements
    ui.renderTasksList(
      currentTasks, 
      currentUser.id, 
      currentUser.role,
      openEditTaskModal, 
      deleteTaskRecord
    );
    ui.renderPaginationBar(result.pagination);
  } catch (error) {
    ui.showToast('Load Failed', error.message, 'error');
    if (listContainer) {
      listContainer.innerHTML = `<div class="empty-state"><h3>Failed to load tasks</h3><p>${error.message}</p></div>`;
    }
  }
}

/**
 * Form popup modal configuration for creating tasks
 */
function openCreateTaskModal() {
  taskForm.reset();
  taskIdField.value = '';
  
  // Set default due date in task modal to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  taskDueDate.value = tomorrow.toISOString().split('T')[0];

  ui.toggleTaskModal(true, 'Create New Task');
}

/**
 * Form popup modal configuration for editing tasks
 */
function openEditTaskModal(task) {
  taskIdField.value = task.id;
  taskTitle.value = task.title;
  taskDesc.value = task.description || '';
  taskStatus.value = task.status;
  taskPriority.value = task.priority;
  
  // Truncate timestamp to YYYY-MM-DD
  taskDueDate.value = task.dueDate.split('T')[0];

  ui.toggleTaskModal(true, 'Modify Task Details');
}

/**
 * Deletes a task from the database
 */
async function deleteTaskRecord(id) {
  if (!confirm('Are you sure you want to permanently delete this task record?')) return;

  try {
    const result = await apiClient.delete(`/tasks/${id}`);
    ui.showToast('Task Deleted', result.message, 'success');
    
    // Refresh
    loadMetrics();
    loadTasks();
  } catch (error) {
    ui.showToast('Delete Failed', error.message, 'error');
  }
}

// ================= EVENT LISTENERS & ROUTING =================

// Transition auth panels
document.getElementById('showRegisterLink').addEventListener('click', (e) => {
  e.preventDefault();
  loginCard.style.display = 'none';
  registerCard.style.display = 'block';
});

document.getElementById('showLoginLink').addEventListener('click', (e) => {
  e.preventDefault();
  registerCard.style.display = 'none';
  loginCard.style.display = 'block';
});

// Authentication session listeners
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const submitBtn = document.getElementById('loginSubmitBtn');

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span>Verifying...</span>';

  try {
    const data = await apiClient.post('/auth/login', { email, password });
    
    // Save credentials locally
    localStorage.setItem('synctask_token', data.token);
    localStorage.setItem('synctask_user', JSON.stringify(data.user));
    currentUser = data.user;

    ui.showToast('Login Successful', `Welcome back, ${currentUser.name}!`, 'success');
    showDashboardView();
  } catch (error) {
    ui.showToast('Authentication Failed', error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>Sign In</span>';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const role = document.getElementById('registerRole').value;
  const submitBtn = document.getElementById('registerSubmitBtn');

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span>Registering...</span>';

  try {
    const data = await apiClient.post('/auth/register', { name, email, password, role });
    
    // Automatically log user in
    localStorage.setItem('synctask_token', data.token);
    localStorage.setItem('synctask_user', JSON.stringify(data.user));
    currentUser = data.user;

    ui.showToast('Registration Successful', `Account created for ${currentUser.name}!`, 'success');
    showDashboardView();
  } catch (error) {
    ui.showToast('Registration Failed', error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>Create Account</span>';
  }
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('synctask_token');
  localStorage.removeItem('synctask_user');
  ui.showToast('Logged Out', 'Your session has closed.', 'info');
  showAuthView();
});

// Task creation and update form submissions
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const id = taskIdField.value;
  const taskData = {
    title: taskTitle.value,
    description: taskDesc.value,
    status: taskStatus.value,
    priority: taskPriority.value,
    dueDate: taskDueDate.value
  };

  const submitBtn = document.getElementById('saveTaskSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span>Processing...</span>';

  try {
    if (id) {
      // Execute UPDATE
      const result = await apiClient.put(`/tasks/${id}`, taskData);
      ui.showToast('Task Updated', result.message, 'success');
    } else {
      // Execute CREATE
      const result = await apiClient.post('/tasks', taskData);
      ui.showToast('Task Created', result.message, 'success');
    }

    ui.toggleTaskModal(false);
    loadMetrics();
    loadTasks();
  } catch (error) {
    ui.showToast('Action Failed', error.message, 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<span>Save Task</span>';
  }
});

// Modal overlays controls
openCreateTaskModalBtn.addEventListener('click', openCreateTaskModal);
closeTaskModalBtn.addEventListener('click', () => ui.toggleTaskModal(false));
cancelTaskFormBtn.addEventListener('click', () => ui.toggleTaskModal(false));

// Listeners for Filtering, Sorting, and Debounced Searching
filterStatus.addEventListener('change', () => {
  paginationState.page = 1;
  loadTasks();
});

filterPriority.addEventListener('change', () => {
  paginationState.page = 1;
  loadTasks();
});

sortField.addEventListener('change', () => {
  paginationState.page = 1;
  loadTasks();
});

// Toggle Sorting Direction
toggleSortOrderBtn.addEventListener('click', () => {
  sortOrderState = sortOrderState === 'desc' ? 'asc' : 'desc';
  
  // Update sorting direction indicator icon
  if (sortOrderState === 'asc') {
    sortOrderIcon.innerHTML = '<path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"/>'; // Up arrow
  } else {
    sortOrderIcon.innerHTML = '<path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z"/>'; // Down arrow
  }
  
  paginationState.page = 1;
  loadTasks();
});

// SEARCH FIELD KEYWORD DEBOUNCE (300ms delay)
taskSearch.addEventListener('input', () => {
  clearTimeout(searchDebounceTimeout);
  searchDebounceTimeout = setTimeout(() => {
    paginationState.page = 1;
    loadTasks();
  }, 300);
});

// Pagination Trigger Button Events
prevPageBtn.addEventListener('click', () => {
  if (paginationState.page > 1) {
    paginationState.page--;
    loadTasks();
  }
});

nextPageBtn.addEventListener('click', () => {
  if (paginationState.page < paginationState.totalPages) {
    paginationState.page++;
    loadTasks();
  }
});

// Listen for JWT expiration notifications from apiClient helper
window.addEventListener('auth-expired', () => {
  ui.showToast('Session Terminated', 'Your credentials expired. Please authenticate again.', 'error');
  showAuthView();
});

// Boot the application on load
window.addEventListener('DOMContentLoaded', initApp);
