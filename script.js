// Basic sentiment analysis function
function analyzeSentiment(text) {
    const positiveWords = ['happy', 'good', 'great', 'excellent', 'joy', 'love', 'excited', 'positive', 'well', 'calm'];
    const negativeWords = ['sad', 'bad', 'terrible', 'angry', 'stressed', 'anxious', 'worried', 'depressed', 'tired', 'overwhelmed'];

    const words = text.toLowerCase().split(/\s+/);
    let score = 0;

    words.forEach(word => {
        if (positiveWords.includes(word)) score += 1;
        if (negativeWords.includes(word)) score -= 1;
    });

    return score;
}

// Get recommendations based on sentiment score
function getRecommendations(score) {
    if (score > 0) {
        return [
            'Keep up the positive mindset! Consider journaling your successes.',
            'Share your good feelings with a friend or family member.',
            'Engage in a hobby that brings you joy.'
        ];
    } else if (score < 0) {
        return [
            'Try deep breathing exercises: Inhale for 4 seconds, hold for 4, exhale for 4.',
            'Take a short walk outside to clear your mind.',
            'Reach out to a trusted friend or counselor for support.',
            'Practice mindfulness or meditation for 5-10 minutes.'
        ];
    } else {
        return [
            'Reflect on what could improve your day.',
            'Try a new activity to boost your mood.',
            'Ensure you\'re getting enough rest and nutrition.'
        ];
    }
}

// Load data from localStorage
function loadData() {
    const data = localStorage.getItem('wellnessData');
    return data ? JSON.parse(data) : [];
}

// Save data to localStorage
function saveData(data) {
    localStorage.setItem('wellnessData', JSON.stringify(data));
}

// Handle form submission
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('moodForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('reflection').value.trim();
            if (!text) return;

            const score = analyzeSentiment(text);
            const recommendations = getRecommendations(score);

            // Display results
            document.getElementById('sentimentScore').textContent = `Sentiment Score: ${score} (Positive: >0, Neutral: 0, Negative: <0)`;
            const recList = document.getElementById('recommendations');
            recList.innerHTML = '';
            recommendations.forEach(rec => {
                const li = document.createElement('li');
                li.textContent = rec;
                recList.appendChild(li);
            });
            document.getElementById('results').style.display = 'block';

            // Store data
            const data = loadData();
            const today = new Date().toISOString().split('T')[0];
            const existingIndex = data.findIndex(item => item.date === today);
            if (existingIndex >= 0) {
                data[existingIndex] = { date: today, text, sentiment: score };
            } else {
                data.push({ date: today, text, sentiment: score });
            }
            saveData(data);
        });
    }

    // Render chart on dashboard
    if (document.getElementById('moodChart')) {
        const data = loadData();
        if (data.length === 0) {
            document.getElementById('noData').style.display = 'block';
            return;
        }

        // Sort data by date
        data.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Prepare data for chart (last 7 days)
        const labels = [];
        const scores = [];
        const now = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(now.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            labels.push(dateStr);
            const entry = data.find(item => item.date === dateStr);
            scores.push(entry ? entry.sentiment : 0);
        }

        const ctx = document.getElementById('moodChart').getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Sentiment Score',
                    data: scores,
                    borderColor: 'rgba(74, 144, 226, 1)',
                    backgroundColor: 'rgba(74, 144, 226, 0.2)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
});
