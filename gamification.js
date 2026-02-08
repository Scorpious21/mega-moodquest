const gamification = {
    async getStats() {
        let stats = await idb.get('stats', 'user_stats');
        if (!stats) {
            stats = {
                id: 'user_stats',
                level: 1,
                xp: 0,
                streak: 0,
                lastEntryDate: null,
                badges: []
            };
            await idb.put('stats', stats);
        }
        return stats;
    },

    async addXP(amount) {
        const stats = await this.getStats();
        stats.xp += amount;
        
        const nextLevelXP = stats.level * 100;
        let leveledUp = false;

        if (stats.xp >= nextLevelXP) {
            stats.xp -= nextLevelXP;
            stats.level += 1;
            leveledUp = true;
        }

        await idb.put('stats', stats);
        return { stats, leveledUp };
    },

    async updateStreak() {
        const stats = await this.getStats();
        const today = new Date().toISOString().split('T')[0];
        
        if (stats.lastEntryDate) {
            const lastDate = new Date(stats.lastEntryDate);
            const currentDate = new Date(today);
            const diffTime = Math.abs(currentDate - lastDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                stats.streak += 1;
            } else if (diffDays > 1) {
                stats.streak = 1;
            }
        } else {
            stats.streak = 1;
        }

        stats.lastEntryDate = today;
        await idb.put('stats', stats);
        
        // Check for streak badges
        await this.checkBadges(stats);
        
        return stats;
    },

    async checkBadges(stats) {
        const newBadges = [];
        const badges = [
            { id: 'first_entry', name: 'First Step', icon: '🌱', condition: (s) => true },
            { id: 'streak_3', name: '3 Day Streak', icon: '🔥', condition: (s) => s.streak >= 3 },
            { id: 'streak_7', name: 'Week Warrior', icon: '⚔️', condition: (s) => s.streak >= 7 },
            { id: 'level_5', name: 'High Five', icon: '✋', condition: (s) => s.level >= 5 },
            { id: 'level_10', name: 'Mood Master', icon: '👑', condition: (s) => s.level >= 10 }
        ];

        for (const badge of badges) {
            if (!stats.badges.includes(badge.id) && badge.condition(stats)) {
                stats.badges.push(badge.id);
                newBadges.push(badge);
            }
        }

        if (newBadges.length > 0) {
            await idb.put('stats', stats);
        }
        return newBadges;
    }
};

const BADGES_DATA = {
    'first_entry': { name: 'First Step', icon: '🌱', desc: 'Logged your first mood' },
    'streak_3': { name: '3 Day Streak', icon: '🔥', desc: 'Logged mood for 3 days in a row' },
    'streak_7': { name: 'Week Warrior', icon: '⚔️', desc: 'Logged mood for 7 days in a row' },
    'level_5': { name: 'High Five', icon: '✋', desc: 'Reached Level 5' },
    'level_10': { name: 'Mood Master', icon: '👑', desc: 'Reached Level 10' }
};
