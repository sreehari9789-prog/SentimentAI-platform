/**
 * Chatbot JavaScript
 * Handles AI assistant chat functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    initChatbot();
    initChatMessages();
    initChatInput();
    initSuggestionChips();
    initVoiceInput();
});

/**
 * Initialize Chatbot
 */
function initChatbot() {
    // Load conversation history
    loadConversationHistory();
    
    // Start with welcome message if no history
    if (!window.conversationHistory || !window.conversationHistory.length) {
        addMessage({
            text: "Hello! I'm your AI Sentiment Assistant. I can help you analyze employee feedback, identify issues, and provide recommendations. What would you like to know?",
            sender: 'ai',
            timestamp: new Date()
        });
    }
}

/**
 * Initialize Chat Messages
 */
function initChatMessages() {
    window.messages = [];
    window.conversationHistory = [];
    
    // Load from localStorage
    loadConversationHistory();
}

/**
 * Initialize Chat Input
 */
function initChatInput() {
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendMessage');
    
    if (input && sendBtn) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
        
        input.addEventListener('input', function() {
            sendBtn.disabled = !this.value.trim();
        });
        
        sendBtn.addEventListener('click', sendMessage);
    }
}

/**
 * Send Message
 */
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Clear input
    input.value = '';
    document.getElementById('sendMessage').disabled = true;
    
    // Add user message
    addMessage({
        text: message,
        sender: 'user',
        timestamp: new Date()
    });
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Get AI response
        const response = await getAIResponse(message);
        
        // Remove typing indicator
        removeTypingIndicator();
        
        // Add AI response
        addMessage({
            text: response,
            sender: 'ai',
            timestamp: new Date()
        });
        
        // Save to history
        saveConversationHistory();
        
    } catch (error) {
        console.error('Chat error:', error);
        removeTypingIndicator();
        
        addMessage({
            text: "I'm sorry, I'm having trouble connecting. Please try again.",
            sender: 'ai',
            timestamp: new Date(),
            error: true
        });
    }
}

/**
 * Get AI Response
 */
async function getAIResponse(message) {
    // Simulate AI thinking
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const lowerMessage = message.toLowerCase();
    
    // Response mapping
    const responses = {
        'sentiment': "Based on today's analysis, overall sentiment is 72% positive, 18% neutral, and 10% negative. Marketing and HR are showing the highest positive sentiment at 85% and 91% respectively.",
        'negative': "The Support department has the most negative sentiment at 35%. Main issues detected: burnout (40% of feedback), workload (35%), and management concerns (25%).",
        'actions': "For your team, I recommend: 1. Schedule regular 1-on-1s, 2. Review workload distribution, 3. Address any burnout concerns immediately, 4. Recognize achievements publicly.",
        'burnout': "Critical burnout risk detected in Support team (8 employees affected). High risk in Engineering (5 employees). Immediate action recommended: wellness check-ins and workload review.",
        'compare': "Engineering sentiment: 68% (↓12% this month). Sales sentiment: 45% (stable). Key differences: Engineering concerned about workload, Sales about compensation.",
        'issues': "Top issues this week: 1. Workload (42 mentions), 2. Burnout (38 mentions), 3. Compensation (25 mentions), 4. Management (20 mentions).",
        'recommend': "Based on current data, I recommend: 1. Schedule skip-level meetings in Engineering, 2. Review compensation in Sales, 3. Implement wellness program in Support, 4. Recognize Marketing team's achievements.",
        'trend': "Sentiment trends over the last 30 days: Marketing ↑15%, HR ↑8%, Engineering ↓12%, Sales ↓5%, Support ↓25%.",
        'department': "Department breakdown: HR (91% positive), Marketing (82% positive), Engineering (68% positive), Sales (45% positive), Support (35% positive).",
        'help': "I can help you with:\n• Overall sentiment analysis\n• Department comparisons\n• Issue detection\n• Action recommendations\n• Burnout risk assessment\n• Trend analysis\n\nJust ask me anything!"
    };
    
    // Match keywords
    if (lowerMessage.includes('sentiment') || lowerMessage.includes('overall')) {
        return responses.sentiment;
    } else if (lowerMessage.includes('most negative') || lowerMessage.includes('worst')) {
        return responses.negative;
    } else if (lowerMessage.includes('action') || lowerMessage.includes('take') || lowerMessage.includes('recommend')) {
        return responses.actions;
    } else if (lowerMessage.includes('burnout') || lowerMessage.includes('risk')) {
        return responses.burnout;
    } else if (lowerMessage.includes('compare') || lowerMessage.includes('versus') || lowerMessage.includes('vs')) {
        return responses.compare;
    } else if (lowerMessage.includes('issue') || lowerMessage.includes('problem') || lowerMessage.includes('top')) {
        return responses.issues;
    } else if (lowerMessage.includes('trend') || lowerMessage.includes('change')) {
        return responses.trend;
    } else if (lowerMessage.includes('department') || lowerMessage.includes('team')) {
        return responses.department;
    } else if (lowerMessage.includes('help') || lowerMessage.includes('what can you')) {
        return responses.help;
    } else {
        return "I understand you're asking about that. Could you please provide more specific details? For example, you can ask about department sentiment, specific issues, or recommendations. Type 'help' to see what I can do.";
    }
}

/**
 * Add Message to Chat
 */
function addMessage(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = message.sender === 'user' ? 
        '<i class="fas fa-user"></i>' : 
        '<i class="fas fa-robot"></i>';
    
    const content = document.createElement('div');
    content.className = 'message-content';
    
    if (message.error) {
        content.classList.add('error');
    }
    
    const time = message.timestamp.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    content.innerHTML = `
        <p>${message.text.replace(/\n/g, '<br>')}</p>
        <div class="message-time">${time}</div>
    `;
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Save to history
    window.messages.push(message);
}

/**
 * Show Typing Indicator
 */
function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const indicator = document.createElement('div');
    indicator.className = 'message ai typing';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

/**
 * Remove Typing Indicator
 */
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

/**
 * Initialize Suggestion Chips
 */
function initSuggestionChips() {
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            const question = this.dataset.question;
            document.getElementById('chatInput').value = question;
            sendMessage();
        });
    });
}

/**
 * Initialize Voice Input
 */
function initVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        console.warn('Voice input not supported');
        return;
    }
    
    const voiceBtn = document.getElementById('voiceInput');
    if (!voiceBtn) return;
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    voiceBtn.addEventListener('click', function() {
        this.classList.add('recording');
        this.innerHTML = '<i class="fas fa-microphone"></i> Listening...';
        
        recognition.start();
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            document.getElementById('chatInput').value = transcript;
            sendMessage();
        };
        
        recognition.onend = () => {
            this.classList.remove('recording');
            this.innerHTML = '<i class="fas fa-microphone"></i>';
        };
        
        recognition.onerror = () => {
            this.classList.remove('recording');
            this.innerHTML = '<i class="fas fa-microphone"></i>';
            showNotification('Could not recognize speech', 'error');
        };
    });
}

/**
 * Save Conversation History
 */
function saveConversationHistory() {
    localStorage.setItem('chatHistory', JSON.stringify(window.messages.slice(-50)));
}

/**
 * Load Conversation History
 */
function loadConversationHistory() {
    const saved = localStorage.getItem('chatHistory');
    if (saved) {
        try {
            const history = JSON.parse(saved);
            history.forEach(msg => {
                msg.timestamp = new Date(msg.timestamp);
                addMessage(msg);
            });
        } catch (e) {
            console.warn('Could not load chat history');
        }
    }
}

/**
 * Clear Conversation
 */
function clearConversation() {
    if (confirm('Clear conversation history?')) {
        localStorage.removeItem('chatHistory');
        document.getElementById('chatMessages').innerHTML = '';
        window.messages = [];
        initChatbot();
    }
}

/**
 * Export Conversation
 */
function exportConversation() {
    const text = window.messages.map(msg => 
        `[${msg.timestamp.toLocaleString()}] ${msg.sender.toUpperCase()}: ${msg.text}`
    ).join('\n\n');
    
    downloadFile(text, 'conversation.txt', 'text/plain');
    showNotification('Conversation exported!', 'success');
}

// Export functions
window.clearConversation = clearConversation;
window.exportConversation = exportConversation;