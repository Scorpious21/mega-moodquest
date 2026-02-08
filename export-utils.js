const exportUtils = {
    async exportToJSON() {
        const entries = await idb.getAll('entries');
        const stats = await idb.get('stats', 'user_stats');
        const data = {
            entries,
            stats,
            exportedAt: new Date().toISOString(),
            version: '1.0.0'
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mega-moodquest-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    async importFromJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.entries) {
                        for (const entry of data.entries) {
                            await idb.put('entries', entry);
                        }
                    }
                    if (data.stats) {
                        await idb.put('stats', data.stats);
                    }
                    resolve(true);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = () => reject(new Error('File reading failed'));
            reader.readAsText(file);
        });
    }
};
