// ============================================
// Auth Utilities - Token & session management
// ============================================

const auth = {
  /**
   * Get current user from localStorage
   */
  getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  /**
   * Get auth token
   */
  getToken() {
    return localStorage.getItem('token');
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn() {
    return !!this.getToken();
  },

  /**
   * Check if current user is admin
   */
  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  /**
   * Check if current user is member
   */
  isMember() {
    const user = this.getUser();
    return user && user.role === 'member';
  },

  /**
   * Save auth data after login
   */
  saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  /**
   * Logout - clear auth data and redirect
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login.html';
  },

  /**
   * Require auth - redirect to login if not authenticated
   */
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  /**
   * Require admin - redirect if not admin
   */
  requireAdmin() {
    if (!this.isLoggedIn() || !this.isAdmin()) {
      window.location.href = '/login.html';
      return false;
    }
    return true;
  },

  /**
   * Update navbar based on auth state
   */
  updateNavbar() {
    const navActions = document.querySelector('.navbar-actions');
    const mobileActions = document.querySelector('.mobile-actions');
    if (!navActions) return;

    const user = this.getUser();

    if (user) {
      const dashUrl = user.role === 'admin' ? '/admin/dashboard.html' : '/member/dashboard.html';
      navActions.innerHTML = `
        <a href="${dashUrl}" class="btn btn-secondary btn-sm">📊 Dashboard</a>
        <button onclick="auth.logout()" class="btn btn-outline btn-sm">Logout</button>
      `;
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="${dashUrl}" class="btn btn-secondary">📊 Dashboard</a>
          <button onclick="auth.logout()" class="btn btn-outline">Logout</button>
        `;
      }
    } else {
      navActions.innerHTML = `
        <a href="/login.html" class="btn btn-secondary btn-sm">Login</a>
        <a href="/join.html" class="btn btn-join btn-sm">✨ Join</a>
      `;
      if (mobileActions) {
        mobileActions.innerHTML = `
          <a href="/login.html" class="btn btn-secondary">Login</a>
          <a href="/join.html" class="btn btn-join">✨ Join</a>
        `;
      }
    }
  }
};

// ============================================
// Toast Notification System
// ============================================

const toast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info', duration = 4000) {
    this.init();

    const toastEl = document.createElement('div');
    toastEl.className = `toast toast-${type}`;
    toastEl.innerHTML = `
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    this.container.appendChild(toastEl);

    setTimeout(() => {
      toastEl.style.animation = 'slideInRight 0.3s ease reverse forwards';
      setTimeout(() => toastEl.remove(), 300);
    }, duration);
  },

  success(message) { this.show(message, 'success'); },
  error(message) { this.show(message, 'error'); },
  info(message) { this.show(message, 'info'); }
};

// ============================================
// Common UI Utilities
// ============================================

/**
 * Scroll-based navbar styling
 */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

/**
 * Mobile hamburger menu toggle
 */
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const nav = document.querySelector('.navbar-nav');
  if (!hamburger || !nav) return;

  hamburger.addEventListener('click', () => {
    nav.classList.toggle('open');
  });

  // Close on link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });
}

/**
 * Scroll animations
 */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));
}

/**
 * Format date
 */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

/**
 * Get initials from name
 */
function getInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

/**
 * Initialize common page features
 */
function initPage() {
  initNavbarScroll();
  initMobileNav();
  initScrollAnimations();
  auth.updateNavbar();
}

// Auto-init on DOM ready
document.addEventListener('DOMContentLoaded', initPage);
