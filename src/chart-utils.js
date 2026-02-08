const chartUtils = {
    chart: null,

    async renderMoodChart(canvasId, days = 7) {
        const entries = await idb.getAll('entries');
        const lastNDays = [];
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            lastNDays.push(d.toISOString().split('T')[0]);
        }

        const dataMap = new Map(entries.map(e => [e.date, e.mood]));
        const labels = lastNDays.map(date => {
            const d = new Date(date);
            return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        });
        const data = lastNDays.map(date => dataMap.get(date) || null);

        const ctx = document.getElementById(canvasId).getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Mood Level',
                    data: data,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.3,
                    fill: true,
                    spanGaps: true,
                    pointRadius: 5,
                    pointBackgroundColor: '#6366f1'
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        min: 1,
                        max: 5,
                        ticks: {
                            stepSize: 1,
                            callback: (value) => {
                                const emojis = ['', '😢', '☹️', '😐', '🙂', '🤩'];
                                return emojis[value];
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
};
