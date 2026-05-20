const ui = {
  /**
   * Slides in a gorgeous glassmorphic toast notification alert
   * @param {string} title - Heading description
   * @param {string} desc - Expanded message details
   * @param {string} type - 'success' | 'error' | 'info'
   */
  showToast(title, desc, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-message ${type}`;

    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-desc">${desc}</div>
      </div>
      <button class="toast-close-btn">&times;</button>
    `;

    // Append to stack
    container.appendChild(toast);

    // Bind manually dismiss
    const closeBtn = toast.querySelector('.toast-close-btn');
    closeBtn.addEventListener('click', () => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 350);
    });

    // Auto dismiss after 4 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 350);
      }
    }, 4500);
  },

  /**
   * Formats a date string into a readable view (e.g. May 20, 2026)
   */
  formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  },

  /**
   * Renders the floating header metrics cards
   */
  updateMetrics(stats = { total: 0, pending: 0, progress: 0, completed: 0 }) {
    document.getElementById('metricTotal').textContent = stats.total;
    document.getElementById('metricPending').textContent = stats.pending;
    document.getElementById('metricProgress').textContent = stats.progress;
    document.getElementById('metricCompleted').textContent = stats.completed;
  },

  /**
   * Renders all task cards in the list container
   */
  renderTasksList(tasks, currentUserId, currentUserRole, onEdit, onDelete) {
    const container = document.getElementById('tasksListContainer');
    if (!container) return;

    container.innerHTML = '';

    if (!tasks || tasks.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>No tasks found</h3>
          <p>Your filter settings yielded no matches, or you haven't created any tasks yet.</p>
          <button class="btn-primary" id="emptyStateCreateBtn" style="padding: 8px 16px; font-size: 13px;">
            Create First Task
          </button>
        </div>
      `;
      
      const emptyBtn = document.getElementById('emptyStateCreateBtn');
      if (emptyBtn) {
        emptyBtn.addEventListener('click', () => {
          document.getElementById('openCreateTaskModalBtn').click();
        });
      }
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    tasks.forEach(task => {
      const card = document.createElement('div');
      card.className = `task-card priority-${task.priority.toLowerCase()}`;

      // Check if task is overdue
      const isOverdue = task.dueDate < today && task.status !== 'completed';
      const dueClass = isOverdue ? 'task-card-due overdue' : 'task-card-due';
      const dueLabel = isOverdue ? `Overdue: ${this.formatDate(task.dueDate)}` : `Due: ${this.formatDate(task.dueDate)}`;

      // Setup priority classes
      const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
      
      // Setup status tag text
      let statusText = 'Pending';
      if (task.status === 'in_progress') statusText = 'In Progress';
      if (task.status === 'completed') statusText = 'Completed';

      // Admin special visual features
      const isAdminView = currentUserRole === 'admin';
      const ownerBadgeHtml = isAdminView 
        ? `<span class="task-card-owner" title="Task Owner User ID">UID: ${task.userId}</span>` 
        : '';

      card.innerHTML = `
        <div>
          <div class="task-card-header">
            <h4 class="task-card-title">${task.title}</h4>
            ${ownerBadgeHtml}
          </div>
          
          <div class="task-card-badges">
            <span class="badge status-${task.status}">${statusText}</span>
            <span class="badge priority-tag priority-${task.priority}">${priorityLabel}</span>
          </div>
          
          <p class="task-card-desc">${task.description || '<i>No description provided.</i>'}</p>
        </div>

        <div class="task-card-footer">
          <div class="${dueClass}">
            <svg style="width: 14px; height: 14px; fill: currentColor;" viewBox="0 0 24 24">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/>
            </svg>
            <span>${dueLabel}</span>
          </div>
          
          <div class="task-card-actions">
            <button class="btn-icon" data-action="edit" data-id="${task.id}" title="Edit Task" style="width: 30px; height: 30px;">
              <svg style="width: 14px; height: 14px; fill: currentColor;" viewBox="0 0 24 24">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
            </button>
            <button class="btn-icon" data-action="delete" data-id="${task.id}" title="Delete Task" style="width: 30px; height: 30px; border-color: hsla(355, 85%, 55%, 0.15); color: var(--priority-high);">
              <svg style="width: 14px; height: 14px; fill: currentColor;" viewBox="0 0 24 24">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
          </div>
        </div>
      `;

      // Bind listener events
      card.querySelector('[data-action="edit"]').addEventListener('click', () => onEdit(task));
      card.querySelector('[data-action="delete"]').addEventListener('click', () => onDelete(task.id));

      container.appendChild(card);
    });
  },

  /**
   * Renders the pagination footer bar details
   */
  renderPaginationBar(pagination) {
    const controls = document.getElementById('paginationControls');
    const indicator = document.getElementById('pageIndicator');
    const prevBtn = document.getElementById('prevPageBtn');
    const nextBtn = document.getElementById('nextPageBtn');

    if (!controls || !indicator || !prevBtn || !nextBtn) return;

    if (!pagination || pagination.totalPages <= 1) {
      controls.style.display = 'none';
      return;
    }

    controls.style.display = 'flex';
    indicator.textContent = `Page ${pagination.page} of ${pagination.totalPages}`;
    
    // Disable states
    prevBtn.disabled = pagination.page <= 1;
    nextBtn.disabled = pagination.page >= pagination.totalPages;
  },

  /**
   * Renders details of current authenticated user in header badge
   */
  updateHeaderUser(user) {
    const header = document.getElementById('appHeader');
    const nameEl = document.getElementById('headerUserName');
    const roleEl = document.getElementById('headerUserRole');
    const avatarEl = document.getElementById('avatarLetter');

    if (!header || !nameEl || !roleEl || !avatarEl) return;

    if (!user) {
      header.style.display = 'none';
      return;
    }

    header.style.display = 'flex';
    nameEl.textContent = user.name;
    
    // Format Role tag
    roleEl.textContent = user.role;
    roleEl.className = `role-tag ${user.role}`;

    // Set first letter avatar
    avatarEl.textContent = user.name ? user.name.charAt(0).toUpperCase() : 'U';
  },

  /**
   * Toggles display overlay of task popup modal
   */
  toggleTaskModal(active, title = 'Create New Task') {
    const modal = document.getElementById('taskModal');
    const titleEl = document.getElementById('modalTitle');
    
    if (!modal) return;

    if (active) {
      if (titleEl) titleEl.textContent = title;
      modal.classList.add('active');
    } else {
      modal.classList.remove('active');
    }
  }
};
