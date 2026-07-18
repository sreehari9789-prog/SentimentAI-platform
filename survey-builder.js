/**
 * Survey Builder JavaScript
 * Handles survey creation functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    initSurveyBuilder();
    initQuestionManagement();
    initSurveyPreview();
    initSurveyActions();
});

/**
 * Initialize Survey Builder
 */
function initSurveyBuilder() {
    // Survey state
    window.surveyState = {
        title: 'Q4 Employee Satisfaction Survey',
        department: 'All',
        type: 'engagement',
        questions: [
            { text: "How satisfied are you with your current workload?", type: "scale" },
            { text: "Do you feel supported by your manager?", type: "yesno" },
            { text: "Rate your work-life balance (1-5).", type: "scale" }
        ]
    };
    
    // Update UI with initial state
    updateQuestionsUI();
    updatePreview();
    
    // Title input
    const titleInput = document.getElementById('surveyTitle');
    if (titleInput) {
        titleInput.addEventListener('input', function() {
            window.surveyState.title = this.value || 'Untitled Survey';
            updatePreview();
        });
    }
    
    // Department select
    const deptSelect = document.getElementById('surveyDepartment');
    if (deptSelect) {
        deptSelect.addEventListener('change', function() {
            window.surveyState.department = this.value;
            updatePreview();
        });
    }
    
    // Type select
    const typeSelect = document.getElementById('surveyType');
    if (typeSelect) {
        typeSelect.addEventListener('change', function() {
            window.surveyState.type = this.value;
            updateAISuggestions(this.value);
        });
    }
}

/**
 * Update Questions UI
 */
function updateQuestionsUI() {
    const questionsList = document.getElementById('selectedQuestionsList');
    if (!questionsList) return;
    
    questionsList.innerHTML = window.surveyState.questions.map((q, index) => `
        <div class="question-item" data-index="${index}">
            <span class="question-text">${q.text}</span>
            <span class="question-type">${q.type}</span>
            <i class="fas fa-times question-remove" onclick="removeQuestion(${index})"></i>
        </div>
    `).join('');
    
    document.getElementById('questionCount').textContent = window.surveyState.questions.length;
}

/**
 * Update Survey Preview
 */
function updatePreview() {
    const previewTitle = document.getElementById('previewTitle');
    const previewDept = document.getElementById('previewDept');
    const previewQuestions = document.getElementById('previewQuestions');
    
    if (previewTitle) {
        previewTitle.textContent = window.surveyState.title;
    }
    
    if (previewDept) {
        previewDept.textContent = window.surveyState.department;
    }
    
    if (previewQuestions) {
        previewQuestions.innerHTML = window.surveyState.questions.map(q => `
            <div class="preview-question">
                <div class="question-text">${q.text}</div>
                <span class="question-type">${q.type}</span>
            </div>
        `).join('');
    }
}

/**
 * Initialize Question Management
 */
function initQuestionManagement() {
    // Add custom question
    const addBtn = document.getElementById('addQuestionBtn');
    if (addBtn) {
        addBtn.addEventListener('click', function() {
            const questionInput = document.getElementById('customQuestion');
            const questionType = document.getElementById('questionType');
            
            if (questionInput.value.trim()) {
                addQuestion({
                    text: questionInput.value,
                    type: questionType.value
                });
                
                questionInput.value = '';
                
                // Animate new question
                gsap.from('.question-item:last-child', {
                    x: -20,
                    opacity: 0,
                    duration: 0.3
                });
            }
        });
    }
    
    // AI suggestions checkboxes
    document.querySelectorAll('#suggestionList input[type="checkbox"]').forEach((checkbox, index) => {
        checkbox.addEventListener('change', function() {
            const suggestionText = this.nextElementSibling.textContent;
            const questionType = suggestionText.includes('(1-5)') ? 'scale' : 
                                suggestionText.includes('?') ? 'yesno' : 'text';
            
            if (this.checked) {
                // Add question if not already present
                if (!window.surveyState.questions.some(q => q.text === suggestionText)) {
                    addQuestion({
                        text: suggestionText,
                        type: questionType
                    });
                }
            } else {
                // Remove question
                removeQuestionByText(suggestionText);
            }
        });
    });
}

/**
 * Add Question
 */
window.addQuestion = function(question) {
    window.surveyState.questions.push(question);
    updateQuestionsUI();
    updatePreview();
};

/**
 * Remove Question
 */
window.removeQuestion = function(index) {
    window.surveyState.questions.splice(index, 1);
    updateQuestionsUI();
    updatePreview();
    
    // Update checkbox if question was from suggestions
    updateSuggestionCheckboxes();
};

/**
 * Remove Question by Text
 */
function removeQuestionByText(text) {
    const index = window.surveyState.questions.findIndex(q => q.text === text);
    if (index !== -1) {
        window.surveyState.questions.splice(index, 1);
        updateQuestionsUI();
        updatePreview();
    }
}

/**
 * Update Suggestion Checkboxes
 */
function updateSuggestionCheckboxes() {
    document.querySelectorAll('#suggestionList input[type="checkbox"]').forEach(checkbox => {
        const suggestionText = checkbox.nextElementSibling.textContent;
        checkbox.checked = window.surveyState.questions.some(q => q.text === suggestionText);
    });
}

/**
 * Get AI Suggestions
 */
function getAISuggestions(surveyType) {
    const suggestions = {
        engagement: [
            "How engaged do you feel with your work?",
            "Do you understand how your role contributes to company goals?",
            "Are you proud to work here?"
        ],
        satisfaction: [
            "How satisfied are you with your current role?",
            "Would you recommend this company as a place to work?",
            "Do you feel valued for your contributions?"
        ],
        wellness: [
            "How would you rate your work-life balance?",
            "Do you feel burned out?",
            "Do you have the resources you need to manage stress?"
        ],
        exit: [
            "What is your primary reason for leaving?",
            "Could anything have been done to keep you?",
            "How would you describe the company culture?"
        ],
        pulse: [
            "How are you feeling this week?",
            "Do you have clear priorities for this week?",
            "Do you feel supported by your team?"
        ]
    };
    
    return suggestions[surveyType] || suggestions.engagement;
}

/**
 * Update AI Suggestions
 */
function updateAISuggestions(surveyType) {
    const suggestions = getAISuggestions(surveyType);
    const list = document.getElementById('suggestionList');
    
    if (list) {
        list.innerHTML = suggestions.map((suggestion, index) => `
            <div class="suggestion-item">
                <input type="checkbox" id="suggest${index}" ${window.surveyState.questions.some(q => q.text === suggestion) ? 'checked' : ''}>
                <label for="suggest${index}">${suggestion}</label>
            </div>
        `).join('');
        
        // Reattach event listeners
        list.querySelectorAll('input[type="checkbox"]').forEach((checkbox, index) => {
            checkbox.addEventListener('change', function() {
                const suggestionText = this.nextElementSibling.textContent;
                const questionType = suggestionText.includes('?') ? 'yesno' : 'scale';
                
                if (this.checked) {
                    if (!window.surveyState.questions.some(q => q.text === suggestionText)) {
                        addQuestion({
                            text: suggestionText,
                            type: questionType
                        });
                    }
                } else {
                    removeQuestionByText(suggestionText);
                }
            });
        });
    }
}

/**
 * Initialize Survey Preview
 */
function initSurveyPreview() {
    // No additional initialization needed
}

/**
 * Initialize Survey Actions
 */
function initSurveyActions() {
    // Create survey button
    const createBtn = document.getElementById('createSurveyBtn');
    if (createBtn) {
        createBtn.addEventListener('click', function() {
            createSurvey();
        });
    }
    
    // Send test button
    const sendTestBtn = document.getElementById('sendTestBtn');
    if (sendTestBtn) {
        sendTestBtn.addEventListener('click', function() {
            sendTestSurvey();
        });
    }
    
    // Publish button
    const publishBtn = document.getElementById('publishBtn');
    if (publishBtn) {
        publishBtn.addEventListener('click', function() {
            publishSurvey();
        });
    }
}

/**
 * Create Survey
 */
async function createSurvey() {
    const btn = document.getElementById('createSurveyBtn');
    
    // Show loading
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating...';
    
    try {
        const response = await fetch('php/api/create-survey.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(window.surveyState)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Survey created successfully!', 'success');
            
            // Animate button
            gsap.to(btn, {
                scale: 1.1,
                duration: 0.2,
                yoyo: true,
                repeat: 1
            });
            
            // Reset form
            setTimeout(() => {
                window.location.href = 'survey-builder.html';
            }, 1500);
        } else {
            showNotification(result.error || 'Failed to create survey', 'error');
        }
    } catch (error) {
        console.error('Error creating survey:', error);
        showNotification('Error creating survey', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-check"></i> Create Survey';
    }
}

/**
 * Send Test Survey
 */
function sendTestSurvey() {
    const email = prompt('Enter email address for test:', 'test@company.com');
    
    if (email) {
        showNotification(`Test survey sent to ${email}`, 'success');
    }
}

/**
 * Publish Survey
 */
function publishSurvey() {
    if (confirm('Are you sure you want to publish this survey?')) {
        showNotification('Survey published successfully!', 'success');
    }
}

/**
 * Save Survey as Draft
 */
function saveDraft() {
    localStorage.setItem('surveyDraft', JSON.stringify(window.surveyState));
    showNotification('Draft saved!', 'success');
}

// Export functions
window.saveDraft = saveDraft;