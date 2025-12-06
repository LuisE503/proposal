// utils.js - helper functions i use throughout the project
// stuff like normalizing text, debounce, and showing toast messages

const Utils = {
    // make ingredient names lowercase and remove extra spaces
    // helps when comparing if two ingredients are the same
    normalizeIngredient: (name) => {
        return name.toLowerCase().trim();
    },

    // debounce - waits a bit before running the function
    // useful for search so it doesnt fire on every keypress
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // shows a toast notification at the bottom of screen
    // way nicer than alert() lol
    showMessage: (msg, type = 'info') => {
        // create container if it doesnt exist
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        // pick icon based on message type
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';

        toast.innerHTML = `<i class="fas fa-${icon}"></i> <span>${msg}</span>`;
        
        container.appendChild(toast);

        // auto remove after 3 seconds with fade animation
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease-out forwards';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }
};
