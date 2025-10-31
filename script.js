// Dark mode toggle
const darkModeToggle = document.getElementById('dark-mode-toggle');
const body = document.body;
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    body.classList.add('dark');
    darkModeToggle.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
}
darkModeToggle.addEventListener('click', () => {
    body.classList.toggle('dark');
    const isDark = body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i> Light Mode' : '<i class="fas fa-moon"></i> Dark Mode';
});

// Word count function
function updateStats(textareaId, statsId) {
    const text = document.getElementById(textareaId).value;
    const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
    const chars = text.length;
    document.getElementById(statsId).textContent = `${words} words | ${chars} characters`;
}

// Event listeners for stats
document.getElementById('input-text').addEventListener('input', () => updateStats('input-text', 'input-stats'));
document.getElementById('output-text').addEventListener('input', () => updateStats('output-text', 'output-stats'));

// Copy to clipboard
document.getElementById('copy-btn').addEventListener('click', () => {
    const outputText = document.getElementById('output-text').value;
    navigator.clipboard.writeText(outputText).then(() => {
        alert('Summary copied to clipboard!');
    }).catch(err => {
        alert('Failed to copy: ' + err);
    });
});

// API toggle
document.getElementById('use-api').addEventListener('change', (e) => {
    document.getElementById('api-key').style.display = e.target.checked ? 'inline' : 'none';
});

// Summarize button
document.getElementById('summarize-btn').addEventListener('click', async function() {
    const inputText = document.getElementById('input-text').value;
    if (!inputText.trim()) {
        alert('Please enter some text to summarize.');
        return;
    }
    const loading = document.getElementById('loading');
    loading.style.display = 'block';
    try {
        let summary;
        if (document.getElementById('use-api').checked) {
            const apiKey = document.getElementById('api-key').value;
            if (!apiKey) {
                alert('Please enter an API key.');
                return;
            }
            summary = await summarizeWithAPI(inputText, apiKey);
        } else {
            summary = summarizeText(inputText);
        }
        document.getElementById('output-text').value = summary;
        updateStats('output-text', 'output-stats');
    } catch (error) {
        alert('Error: ' + error.message);
    } finally {
        loading.style.display = 'none';
    }
});

// Basic summarization function
function summarizeText(text) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length <= 3) return text;
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    const wordFreq = {};
    words.forEach(word => wordFreq[word] = (wordFreq[word] || 0) + 1);
    const sentenceScores = sentences.map(sentence => {
        const sentenceWords = sentence.toLowerCase().match(/\b\w+\b/g) || [];
        const score = sentenceWords.reduce((sum, word) => sum + (wordFreq[word] || 0), 0);
        return { sentence, score };
    });
    sentenceScores.sort((a, b) => b.score - a.score);
    const topSentences = sentenceScores.slice(0, 3).map(item => item.sentence.trim());
    return topSentences.join('. ') + '.';
}

// API summarization (Hugging Face example)
async function summarizeWithAPI(text, apiKey) {
    const response = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ inputs: text, parameters: { max_length: 150, min_length: 50 } })
    });
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    return data[0]?.summary_text || 'No summary generated.';
}