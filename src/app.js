// App State
let selectedMood = null;

// DOM Elements
const moodBtns = document.querySelectorAll('.mood-btn');
const saveMoodBtn = document.getElementById('save-mood');
const moodNote = document.getElementById('mood-note');
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const entriesList = document.getElementById('entries-list');
const userLevel = document.getElementById('user-level');
const userStreak = document.getElementById('user-streak');
const xpBarFill = document.getElementById('xp-bar-fill');
const badgesContainer = document.getElementById('badges-container');
const chartRangeBtns = document.querySelectorAll('.chart-range-btn');

// Initialization
async function initApp() {
    await idb.init();
    await updateUI();
    await renderEntries();
    await chartUtils.renderMoodChart('moodChart', 7);
}

// UI Updates
async function updateUI() {
    const stats = await gamification.getStats();
    userLevel.textContent = `Lvl ${stats.level}`;
    userStreak.textContent = `🔥 ${stats.streak}`;
    
    const nextLevelXP = stats.level * 100;
    const xpPercent = (stats.xp / nextLevelXP) * 100;
    xpBarFill.style.width = `${xpPercent}%`;

    // Update Badges
    badgesContainer.innerHTML = '';
    Object.keys(BADGES_DATA).forEach(badgeId => {
        const badge = BADGES_DATA[badgeId];
        const isEarned = stats.badges.includes(badgeId);
        const badgeEl = document.createElement('div');
        badgeEl.className = `badge-item ${isEarned ? 'earned' : ''}`;
        badgeEl.innerHTML = `
            <div class="badge-icon">${badge.icon}</div>
            <div class="badge-name">${badge.name}</div>
        `;
        badgeEl.title = badge.desc;
        badgesContainer.appendChild(badgeEl);
    });
}

async function renderEntries() {
    const entries = await idb.getAll('entries');
    entries.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    entriesList.innerHTML = '';
    const emojis = ['', '😢', '☹️', '😐', '🙂', '🤩'];
    
    entries.slice(0, 5).forEach(entry => {
        const div = document.createElement('div');
        div.className = 'entry-item';
        div.innerHTML = `
            <div class="entry-mood">${emojis[entry.mood]}</div>
            <div class="entry-details">
                <div class="entry-date">${new Date(entry.date).toLocaleDateString()}</div>
                <div class="entry-note">${entry.note || 'No note'}</div>
            </div>
        `;
        entriesList.appendChild(div);
    });
}

// Event Listeners
moodBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        moodBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedMood = parseInt(btn.dataset.mood);
    });
});

saveMoodBtn.addEventListener('click', async () => {
    if (!selectedMood) {
        alert('Please select a mood!');
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const existing = await idb.get('entries', today);

    if (existing) {
        alert('You have already logged your mood for today!');
        return;
    }

    const entry = {
        date: today,
        mood: selectedMood,
        note: moodNote.value,
        timestamp: Date.now()
    };

    await idb.put('entries', entry);
    
    // Gamification
    const { leveledUp } = await gamification.addXP(20);
    await gamification.updateStreak();
    
    if (leveledUp) {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 }
        });
    }

    // Reset UI
    selectedMood = null;
    moodBtns.forEach(b => b.classList.remove('selected'));
    moodNote.value = '';
    
    await updateUI();
    await renderEntries();
    await chartUtils.renderMoodChart('moodChart', 7);
    
    alert('Mood logged! +20 XP');
});

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        tabContents.forEach(content => {
            content.classList.add('hidden');
            if (content.id === `${tab}-tab`) {
                content.classList.remove('hidden');
            }
        });

        if (tab === 'stats') {
            chartUtils.renderMoodChart('moodChart', 7);
        }
    });
});

chartRangeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        chartRangeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        chartUtils.renderMoodChart('moodChart', parseInt(btn.dataset.range));
    });
});

// Settings Actions
document.getElementById('setup-pin').addEventListener('click', async () => {
    const pin = prompt('Enter a 4-digit PIN:');
    if (pin && pin.length === 4 && /^\d+$/.test(pin)) {
        await auth.setPIN(pin);
        alert('PIN set successfully!');
    } else {
        alert('Invalid PIN. Please enter 4 digits.');
    }
});

document.getElementById('remove-pin').addEventListener('click', async () => {
    if (confirm('Are you sure you want to remove your PIN?')) {
        await auth.removePIN();
        alert('PIN removed.');
    }
});

document.getElementById('export-data').addEventListener('click', () => {
    exportUtils.exportToJSON();
});

document.getElementById('import-data').addEventListener('click', () => {
    document.getElementById('import-data-input').click();
});

document.getElementById('import-data-input').addEventListener('change', async (e) => {
    if (e.target.files.length > 0) {
        try {
            await exportUtils.importFromJSON(e.target.files[0]);
            alert('Data imported successfully!');
            location.reload();
        } catch (err) {
            alert('Error importing data: ' + err.message);
        }
    }
});

// Start Auth Flow
handleAuth().then(() => {
    // If no PIN, init app immediately
    auth.hasPIN().then(hasPin => {
        if (!hasPin) initApp();
    });
});
