// app.js

// Habits list
const HABITS = [
    { id: 'habit_1', name: 'Wake up at 6 am', icon: '🌅' },
    { id: 'habit_2', name: 'Drink 5 litres of water', icon: '💧' },
    { id: 'habit_3', name: 'Exercise', icon: '💪' },
    { id: 'habit_4', name: '7 hours of continuous work', icon: '💻' },
    { id: 'habit_5', name: 'Complete all 3 meals', icon: '🍽️' },
    { id: 'habit_6', name: 'No junk food', icon: '🥗' },
    { id: 'habit_7', name: 'No masturbation', icon: '🛡️' },
    { id: 'habit_8', name: 'Sleep before 11 pm', icon: '🌙' }
];

// App State
let state = {
    startDate: null,
    rv: {},
    rs: {},
    adminMode: false
};

// LocalStorage Keys
const STORAGE_KEY = 'daily_monitor_state';

// Helper: Normalize Date to Midnight local time
function getNormalizedDate(dateInput) {
    const d = dateInput ? new Date(dateInput) : new Date();
    d.setHours(0, 0, 0, 0);
    return d;
}

// Format Date nicely
function formatDate(date) {
    const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Calculate Date for a specific Day index
function getDateForDayIndex(startDateStr, index) {
    const start = new Date(startDateStr);
    start.setDate(start.getDate() + index);
    return formatDate(start);
}

// Initialize Application State
function initStore() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
        try {
            state = JSON.parse(raw);
            // Ensure adminMode is boolean
            state.adminMode = !!state.adminMode;
        } catch (e) {
            console.error("Error parsing local storage state, resetting.", e);
            resetAllData();
        }
    } else {
        resetAllData(false);
    }
}

// Save State to LocalStorage
function saveStore() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// Reset Tracker Data
function resetAllData(shouldReload = true) {
    const midnightToday = getNormalizedDate();
    state = {
        startDate: midnightToday.toISOString(),
        rv: {},
        rs: {},
        adminMode: state.adminMode || false
    };
    
    // Initialize empty records for 30 days
    for (let i = 0; i < 30; i++) {
        const dayKey = `day_${i}`;
        state.rv[dayKey] = {};
        state.rs[dayKey] = {};
        HABITS.forEach(h => {
            state.rv[dayKey][h.id] = false;
            state.rs[dayKey][h.id] = false;
        });
    }
    
    saveStore();
    if (shouldReload) {
        showToast("Tracker has been reset successfully!", "warning");
        renderAll();
    }
}

// Get Current Day Index based on start date
function getCurrentDayIndex() {
    if (!state.startDate) return 0;
    const start = getNormalizedDate(state.startDate);
    const now = getNormalizedDate();
    const diffMs = now - start;
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    return diffDays; // 0 = Day 1, 1 = Day 2, etc.
}

// DOM Elements
const currentDayBadge = document.getElementById('current-day-badge');
const cycleProgressBar = document.getElementById('cycle-progress-bar');
const todayDateText = document.getElementById('today-date-text');
const adminModeToggle = document.getElementById('admin-mode-toggle');
const resetCycleBtn = document.getElementById('reset-cycle-btn');
const resetModal = document.getElementById('reset-modal');
const closeResetModal = document.getElementById('close-reset-modal');
const cancelResetBtn = document.getElementById('cancel-reset-btn');
const confirmResetBtn = document.getElementById('confirm-reset-btn');

// History Modal elements
const historyModal = document.getElementById('history-modal');
const closeHistoryModal = document.getElementById('close-history-modal');
const closeHistoryBtn = document.getElementById('close-history-btn');
const historyTitle = document.getElementById('history-title');
const historySubtitle = document.getElementById('history-subtitle');
const historyTasksContainer = document.getElementById('history-tasks-container');
const historyStatusSummary = document.getElementById('history-status-summary');
const historyAdminBadge = document.getElementById('history-admin-badge');
const historyLockedBadge = document.getElementById('history-locked-badge');

// Active history tracker modal variables
let activeModalDay = null;
let activeModalUser = null; // 'rv' or 'rs'

// Toast notifications
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = '🔔';
    if (type === 'success') icon = '✅';
    else if (type === 'warning') icon = '⚠️';
    else if (type === 'info') icon = 'ℹ️';
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    
    // Fade out and remove
    setTimeout(() => {
        toast.classList.add('toast-fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 4000);
}

// Particle explosion for celebration
function triggerCelebration(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    for (let i = 0; i < 18; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        particle.style.width = `${Math.random() * 8 + 4}px`;
        particle.style.height = particle.style.width;
        
        // Random bright colors
        const colors = ['#10b981', '#34d399', '#60a5fa', '#6366f1', '#fbbf24', '#f43f5e'];
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.borderRadius = '50%';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '999';
        
        // Random velocity
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 6 + 3;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        document.body.appendChild(particle);
        
        let posX = x;
        let posY = y;
        let opacity = 1;
        
        const animation = setInterval(() => {
            posX += vx;
            posY += vy + 0.15; // Gravity pull
            opacity -= 0.03;
            
            particle.style.left = `${posX}px`;
            particle.style.top = `${posY}px`;
            particle.style.opacity = opacity;
            
            if (opacity <= 0) {
                clearInterval(animation);
                particle.remove();
            }
        }, 16);
    }
}

// Main Render Function
function renderAll() {
    const currentDayIdx = getCurrentDayIndex();
    const displayDay = Math.min(30, Math.max(1, currentDayIdx + 1));
    
    // Update Header Badge and Progress Bar
    currentDayBadge.textContent = currentDayIdx >= 30 ? "Cycle Completed 🏁" : `Day ${displayDay} / 30`;
    const progressPercent = Math.min(100, Math.max(0, ((currentDayIdx + 1) / 30) * 100));
    cycleProgressBar.style.width = `${progressPercent}%`;
    
    // Update Date Display
    todayDateText.textContent = formatDate(new Date());

    // Update Admin Mode Checkbox state
    adminModeToggle.checked = state.adminMode;

    // Render RV Today & RV Grid
    renderUserToday('rv', currentDayIdx);
    renderUserGrid('rv', currentDayIdx);
    
    // Render RS Today & RS Grid
    renderUserToday('rs', currentDayIdx);
    renderUserGrid('rs', currentDayIdx);

    // Update Overall Stats
    updateOverallStats();
}

// Update Overall Progress indicators
function updateOverallStats() {
    const currentDayIdx = getCurrentDayIndex();
    const totalDaysToCount = Math.min(30, currentDayIdx + 1);
    
    ['rv', 'rs'].forEach(user => {
        let completedTasksCount = 0;
        let totalPossibleTasks = totalDaysToCount * 8;
        
        for (let i = 0; i < totalDaysToCount; i++) {
            const dayKey = `day_${i}`;
            const dayData = state[user][dayKey] || {};
            HABITS.forEach(h => {
                if (dayData[h.id]) completedTasksCount++;
            });
        }
        
        const completionRate = totalPossibleTasks > 0 ? Math.round((completedTasksCount / totalPossibleTasks) * 100) : 0;
        
        // Update stats card text
        document.getElementById(`${user}-overall-progress`).textContent = `${completionRate}%`;
        
        // Update circle stroke offset
        const ring = document.getElementById(`${user}-progress-ring`);
        if (ring) {
            // Circumference of radius 24 is 2 * Math.PI * 24 = 150.796
            const circumference = 150.796;
            const offset = circumference - (completionRate / 100) * circumference;
            ring.style.strokeDashoffset = offset;
        }
    });
}

// Render the habits list for Today focus
function renderUserToday(user, currentDayIdx) {
    const container = document.getElementById(`${user}-habits-container`);
    container.innerHTML = '';
    
    const todayScoreEl = document.getElementById(`${user}-today-score`);
    
    // If we have finished the 30-day cycle, block active checking and display a nice message
    if (currentDayIdx >= 30) {
        container.innerHTML = `<div class="info-alert">30 days completed! Go RV & RS! 🎉<br>Click 'Reset Cycle' above to start a new 30-day program.</div>`;
        todayScoreEl.textContent = '30/30 Days Done';
        return;
    }
    
    const dayKey = `day_${currentDayIdx}`;
    const dayData = state[user][dayKey] || {};
    
    // Count completions for today
    let completedCount = 0;
    HABITS.forEach(h => {
        if (dayData[h.id]) completedCount++;
    });
    
    todayScoreEl.textContent = `${completedCount} / 8 Complete`;
    
    HABITS.forEach((h, index) => {
        const isDone = !!dayData[h.id];
        
        const card = document.createElement('div');
        card.className = `habit-card ${isDone ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="habit-icon">${h.icon}</div>
            <div class="habit-details">
                <span class="habit-name">${h.name}</span>
                <span class="habit-number">Habit ${index + 1}</span>
            </div>
            <div class="habit-checkbox">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
        `;
        
        // Click Event: toggle state
        card.addEventListener('click', (e) => {
            const currentVal = state[user][dayKey][h.id];
            state[user][dayKey][h.id] = !currentVal;
            saveStore();
            
            // Re-render
            renderAll();
            
            // If it was checked and completed all 8, trigger visual effect
            if (!currentVal) {
                // If it became true, check if all are complete
                const updatedDayData = state[user][dayKey];
                const allDone = HABITS.every(hab => updatedDayData[hab.id]);
                if (allDone) {
                    showToast(`Amazing! ${user.toUpperCase()} has completed all 8 habits today! 🌟`, 'success');
                    triggerCelebration(card);
                } else {
                    // Small click explosion
                    triggerCelebration(card);
                }
            }
        });
        
        container.appendChild(card);
    });
}

// Render the 30-day timeline grid
function renderUserGrid(user, currentDayIdx) {
    const grid = document.getElementById(`${user}-timeline-grid`);
    grid.innerHTML = '';
    
    for (let i = 0; i < 30; i++) {
        const dayKey = `day_${i}`;
        const dayData = state[user][dayKey] || {};
        
        // Count completions for this day
        let completedCount = 0;
        HABITS.forEach(h => {
            if (dayData[h.id]) completedCount++;
        });
        
        const block = document.createElement('div');
        
        // Determine status and style class
        if (i < currentDayIdx) {
            // Past Day: check if completed all or not
            if (completedCount === 8) {
                block.className = 'day-block completed';
            } else if (completedCount === 0) {
                block.className = 'day-block failed';
            } else {
                block.className = 'day-block partial';
            }
        } else if (i === currentDayIdx) {
            // Today (current active day)
            block.className = 'day-block today';
        } else {
            // Future Day
            block.className = 'day-block future';
        }
        
        block.innerHTML = `
            <span>D${i + 1}</span>
            <span class="day-completion-ratio">${completedCount}/8</span>
        `;
        
        // Click action: open history modal
        if (i <= currentDayIdx) {
            block.addEventListener('click', () => {
                openHistory(user, i);
            });
        }
        
        grid.appendChild(block);
    }
}

// Open History Modal
function openHistory(user, dayIndex) {
    activeModalDay = dayIndex;
    activeModalUser = user;
    
    const dayKey = `day_${dayIndex}`;
    const dayData = state[user][dayKey] || {};
    const currentDayIdx = getCurrentDayIndex();
    
    // Title
    historyTitle.textContent = `Day ${dayIndex + 1} Details`;
    historySubtitle.textContent = `For ${user.toUpperCase()} — Date: ${getDateForDayIndex(state.startDate, dayIndex)}`;
    
    // Status Text
    let completedCount = 0;
    HABITS.forEach(h => {
        if (dayData[h.id]) completedCount++;
    });
    
    historyStatusSummary.className = 'status-summary-bar';
    if (dayIndex < currentDayIdx) {
        if (completedCount === 8) {
            historyStatusSummary.textContent = `✅ Completed All (8/8) — Target Met`;
            historyStatusSummary.classList.add('completed');
        } else if (completedCount === 0) {
            historyStatusSummary.textContent = `❌ Missed All (0/8) — Target Failed`;
            historyStatusSummary.classList.add('failed');
        } else {
            historyStatusSummary.textContent = `⚠️ Partially Completed (${completedCount}/8) — Target Failed`;
            historyStatusSummary.classList.add('partial');
        }
    } else {
        // Today
        historyStatusSummary.textContent = `⚡ Active Today — Progress: ${completedCount}/8`;
        historyStatusSummary.classList.add('partial');
    }
    
    // Admin Override Badge vs Locked Badge visibility
    const isPast = dayIndex < currentDayIdx;
    if (state.adminMode) {
        historyAdminBadge.style.display = 'block';
        historyLockedBadge.style.display = 'none';
    } else {
        historyAdminBadge.style.display = 'none';
        historyLockedBadge.style.display = isPast ? 'block' : 'none';
    }
    
    // Render Modal Habits
    renderModalHabits();
    
    // Display Modal
    historyModal.classList.add('active');
}

function renderModalHabits() {
    historyTasksContainer.innerHTML = '';
    const dayKey = `day_${activeModalDay}`;
    const dayData = state[activeModalUser][dayKey] || {};
    const currentDayIdx = getCurrentDayIndex();
    
    // Can edit if it is today OR admin mode is enabled
    const isEditable = (activeModalDay === currentDayIdx) || state.adminMode;
    
    HABITS.forEach((h, index) => {
        const isDone = !!dayData[h.id];
        
        const card = document.createElement('div');
        // If editable, it acts as a normal card, otherwise has locked state visual
        card.className = `habit-card ${isDone ? 'completed' : ''} ${!isEditable && !isDone ? 'failed' : ''}`;
        if (!isEditable) {
            card.style.cursor = 'default';
        }
        
        card.innerHTML = `
            <div class="habit-icon">${h.icon}</div>
            <div class="habit-details">
                <span class="habit-name">${h.name}</span>
                <span class="habit-number">Habit ${index + 1}</span>
            </div>
            <div class="habit-checkbox">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
        `;
        
        if (isEditable) {
            card.addEventListener('click', () => {
                const currentVal = state[activeModalUser][dayKey][h.id];
                state[activeModalUser][dayKey][h.id] = !currentVal;
                saveStore();
                
                // Re-render modal list and main UI
                renderModalHabits();
                
                // Dynamically update history summary score
                let newCompletedCount = 0;
                const newDayData = state[activeModalUser][dayKey];
                HABITS.forEach(hab => {
                    if (newDayData[hab.id]) newCompletedCount++;
                });
                
                // Update text
                historyStatusSummary.className = 'status-summary-bar';
                if (activeModalDay < currentDayIdx) {
                    if (newCompletedCount === 8) {
                        historyStatusSummary.textContent = `✅ Completed All (8/8) — Target Met`;
                        historyStatusSummary.classList.add('completed');
                    } else if (newCompletedCount === 0) {
                        historyStatusSummary.textContent = `❌ Missed All (0/8) — Target Failed`;
                        historyStatusSummary.classList.add('failed');
                    } else {
                        historyStatusSummary.textContent = `⚠️ Partially Completed (${newCompletedCount}/8) — Target Failed`;
                        historyStatusSummary.classList.add('partial');
                    }
                } else {
                    historyStatusSummary.textContent = `⚡ Active Today — Progress: ${newCompletedCount}/8`;
                    historyStatusSummary.classList.add('partial');
                }
                
                renderAll();
            });
        }
        
        historyTasksContainer.appendChild(card);
    });
}

// Close History Modal
function closeHistory() {
    historyModal.classList.remove('active');
    activeModalDay = null;
    activeModalUser = null;
}

// Event Listeners
adminModeToggle.addEventListener('change', (e) => {
    state.adminMode = e.target.checked;
    saveStore();
    if (state.adminMode) {
        showToast("Admin Edit Mode enabled! You can now adjust past days.", "info");
    } else {
        showToast("Admin Edit Mode disabled.", "info");
    }
    
    // If the modal is currently open, re-render it to update interactive states
    if (historyModal.classList.contains('active')) {
        openHistory(activeModalUser, activeModalDay);
    }
    
    renderAll();
});

resetCycleBtn.addEventListener('click', () => {
    resetModal.classList.add('active');
});

closeResetModal.addEventListener('click', () => {
    resetModal.classList.remove('active');
});

cancelResetBtn.addEventListener('click', () => {
    resetModal.classList.remove('active');
});

confirmResetBtn.addEventListener('click', () => {
    resetAllData();
    resetModal.classList.remove('active');
});

closeHistoryModal.addEventListener('click', closeHistory);
closeHistoryBtn.addEventListener('click', closeHistory);

// Close modals when clicking backdrop
window.addEventListener('click', (e) => {
    if (e.target === resetModal) {
        resetModal.classList.remove('active');
    }
    if (e.target === historyModal) {
        closeHistory();
    }
});

// Run Init
initStore();
renderAll();

// Set up live countdown & check for new day rolls
updateCountdown();
setInterval(() => {
    updateCountdown();
    
    // Check if the currentDayIndex has changed (e.g. system calendar rolled over to a new day)
    // If so, re-render to reflect new locked items/today panel automatically!
    const currentDayIdx = getCurrentDayIndex();
    const renderedBadgeText = currentDayBadge.textContent;
    
    // A simplified check: if it is active day (not finished) and index doesn't match rendering
    if (currentDayIdx < 30 && !renderedBadgeText.includes(`Day ${currentDayIdx + 1}`)) {
        renderAll();
        showToast("A new day has started! Previous tasks locked.", "info");
    }
}, 1000);
