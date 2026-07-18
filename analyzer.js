/**
 * Analyzer JavaScript
 * Handles sentiment analysis functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    'use strict';
    
    initAnalyzerTabs();
    initTextAnalyzer();
    initFileUploads();
    initVoiceAnalysis();
});

/**
 * Initialize Analyzer Tabs
 */
function initAnalyzerTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs and panes
            document.querySelectorAll('.tab-btn').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            // Show corresponding pane
            const tabId = this.dataset.tab;
            document.getElementById(tabId + '-tab').classList.add('active');
            
            // Animate pane
            gsap.fromTo('#' + tabId + '-tab', 
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5 }
            );
        });
    });
}

/**
 * Initialize Text Analyzer
 */
function initTextAnalyzer() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const textInput = document.getElementById('textInput');
    
    if (analyzeBtn && textInput) {
        analyzeBtn.addEventListener('click', function() {
            const text = textInput.value.trim();
            const department = document.getElementById('departmentSelect')?.value || '';
            const surveyType = document.getElementById('surveyTypeSelect')?.value || '';
            const isAnonymous = document.getElementById('anonymousCheck')?.checked || true;
            
            if (!text) {
                showNotification('Please enter some text to analyze', 'warning');
                return;
            }
            
            // Show loading state
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
            
            // Perform analysis
            analyzeText(text, department, surveyType, isAnonymous)
                .then(result => {
                    displayResults(result);
                    showNotification('Analysis complete!', 'success');
                })
                .catch(error => {
                    console.error('Analysis error:', error);
                    showNotification('Error analyzing text', 'error');
                })
                .finally(() => {
                    this.disabled = false;
                    this.innerHTML = '<i class="fas fa-microchip"></i> Analyze Sentiment';
                });
        });
    }
}

/**
 * Analyze Text via API
 */
async function analyzeText(text, department, surveyType, isAnonymous) {
    const response = await fetch('php/api/analyze.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            text: text,
            department: department,
            surveyType: surveyType,
            isAnonymous: isAnonymous
        })
    });
    
    return await response.json();
}

/**
 * Display Analysis Results
 */
function displayResults(data) {
    const results = document.getElementById('analysisResults');
    results.classList.remove('hidden');
    
    // Animate results
    gsap.fromTo(results,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.5 }
    );
    
    // Update sentiment bars
    const analysis = data.analysis;
    
    // Update percentages
    document.getElementById('positivePercent').textContent = 
        analysis.sentiment === 'positive' ? analysis.score + '%' : '0%';
    document.getElementById('neutralPercent').textContent = 
        analysis.sentiment === 'neutral' ? analysis.score + '%' : '0%';
    document.getElementById('negativePercent').textContent = 
        analysis.sentiment === 'negative' ? analysis.score + '%' : '0%';
    
    // Animate bars
    gsap.to('#positiveBar', { 
        width: analysis.sentiment === 'positive' ? analysis.score + '%' : '0%', 
        duration: 1 
    });
    gsap.to('#neutralBar', { 
        width: analysis.sentiment === 'neutral' ? analysis.score + '%' : '0%', 
        duration: 1 
    });
    gsap.to('#negativeBar', { 
        width: analysis.sentiment === 'negative' ? analysis.score + '%' : '0%', 
        duration: 1 
    });
    
    // Update emotions
    const emotionTags = document.getElementById('emotionTags');
    emotionTags.innerHTML = '';
    
    if (analysis.emotions && analysis.emotions.length) {
        analysis.emotions.forEach(emotion => {
            const tag = document.createElement('span');
            tag.className = 'emotion-tag';
            tag.innerHTML = `<i class="fas fa-smile"></i> ${emotion}`;
            emotionTags.appendChild(tag);
        });
    } else {
        emotionTags.innerHTML = '<span class="emotion-tag">No emotions detected</span>';
    }
    
    // Update issues
    const issuesList = document.getElementById('issuesList');
    issuesList.innerHTML = '';
    
    if (analysis.issues && analysis.issues.length) {
        analysis.issues.forEach(issue => {
            const item = document.createElement('div');
            item.className = 'issue-item';
            item.innerHTML = `
                <i class="fas fa-exclamation-circle" style="color: var(--danger); margin-right: 10px;"></i>
                ${issue.charAt(0).toUpperCase() + issue.slice(1)}
            `;
            issuesList.appendChild(item);
        });
    } else {
        issuesList.innerHTML = '<div class="issue-item">No issues detected</div>';
    }
    
    // Update recommendations
    const recList = document.getElementById('recommendationsList');
    recList.innerHTML = '';
    
    if (analysis.recommendations && analysis.recommendations.length) {
        analysis.recommendations.forEach(rec => {
            const item = document.createElement('div');
            item.className = 'recommendation-item';
            item.innerHTML = `
                <i class="fas fa-lightbulb" style="color: var(--warning); margin-right: 10px;"></i>
                ${rec}
            `;
            recList.appendChild(item);
        });
    }
    
    // Update detailed analysis
    document.getElementById('analysisDetails').innerHTML = `
        <p><strong>Confidence:</strong> ${analysis.confidence}%</p>
        <p><strong>Positive Keywords:</strong> ${analysis.positive_keywords || 0}</p>
        <p><strong>Negative Keywords:</strong> ${analysis.negative_keywords || 0}</p>
        <p><strong>Analysis Time:</strong> ${data.timestamp || new Date().toLocaleString()}</p>
    `;
}

/**
 * Initialize File Uploads
 */
function initFileUploads() {
    // CSV Upload
    const csvArea = document.getElementById('csvUploadArea');
    const csvInput = document.getElementById('csvFile');
    const csvBtn = document.getElementById('uploadCsvBtn');
    
    if (csvArea && csvInput) {
        csvArea.addEventListener('click', () => csvInput.click());
        
        csvInput.addEventListener('change', function() {
            if (this.files.length) {
                csvBtn.disabled = false;
                showNotification(`File selected: ${this.files[0].name}`, 'info');
            }
        });
        
        csvArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            csvArea.style.borderColor = 'var(--primary)';
            csvArea.style.background = 'rgba(99, 102, 241, 0.1)';
        });
        
        csvArea.addEventListener('dragleave', () => {
            csvArea.style.borderColor = '';
            csvArea.style.background = '';
        });
        
        csvArea.addEventListener('drop', (e) => {
            e.preventDefault();
            csvArea.style.borderColor = '';
            csvArea.style.background = '';
            
            const files = e.dataTransfer.files;
            if (files.length) {
                csvInput.files = files;
                csvBtn.disabled = false;
                showNotification(`File selected: ${files[0].name}`, 'info');
            }
        });
    }
    
    if (csvBtn) {
        csvBtn.addEventListener('click', function() {
            const file = csvInput.files[0];
            if (!file) return;
            
            uploadFile(file, 'csv');
        });
    }
    
    // Voice Upload
    const voiceArea = document.getElementById('voiceUploadArea');
    const voiceInput = document.getElementById('voiceFile');
    const voiceBtn = document.getElementById('uploadVoiceBtn');
    
    if (voiceArea && voiceInput) {
        voiceArea.addEventListener('click', () => voiceInput.click());
        
        voiceInput.addEventListener('change', function() {
            if (this.files.length) {
                voiceBtn.disabled = false;
                showNotification(`File selected: ${this.files[0].name}`, 'info');
            }
        });
        
        voiceArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            voiceArea.style.borderColor = 'var(--primary)';
            voiceArea.style.background = 'rgba(99, 102, 241, 0.1)';
        });
        
        voiceArea.addEventListener('dragleave', () => {
            voiceArea.style.borderColor = '';
            voiceArea.style.background = '';
        });
        
        voiceArea.addEventListener('drop', (e) => {
            e.preventDefault();
            voiceArea.style.borderColor = '';
            voiceArea.style.background = '';
            
            const files = e.dataTransfer.files;
            if (files.length) {
                voiceInput.files = files;
                voiceBtn.disabled = false;
                showNotification(`File selected: ${files[0].name}`, 'info');
            }
        });
    }
    
    if (voiceBtn) {
        voiceBtn.addEventListener('click', function() {
            const file = voiceInput.files[0];
            if (!file) return;
            
            uploadFile(file, 'voice');
        });
    }
}

/**
 * Upload File
 */
async function uploadFile(file, type) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    
    const uploadBtn = type === 'csv' ? 
        document.getElementById('uploadCsvBtn') : 
        document.getElementById('uploadVoiceBtn');
    
    // Show loading
    uploadBtn.disabled = true;
    uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    
    try {
        const response = await fetch('php/api/upload.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('File uploaded successfully!', 'success');
            
            if (type === 'csv') {
                displayBatchResults(result.data);
            } else {
                // Process voice file
                processVoiceFile(result.file_path);
            }
        } else {
            showNotification(result.error || 'Upload failed', 'error');
        }
    } catch (error) {
        console.error('Upload error:', error);
        showNotification('Error uploading file', 'error');
    } finally {
        uploadBtn.disabled = false;
        uploadBtn.innerHTML = type === 'csv' ? 
            '<i class="fas fa-upload"></i> Upload & Analyze' : 
            '<i class="fas fa-microphone"></i> Upload & Analyze';
    }
}

/**
 * Display Batch Results
 */
function displayBatchResults(data) {
    const results = document.getElementById('analysisResults');
    results.classList.remove('hidden');
    
    results.innerHTML = `
        <h2>Batch Analysis Results</h2>
        <div class="results-summary">
            <p>Processed ${data.total} entries</p>
            <p>Success: ${data.success}</p>
            <p>Failed: ${data.failed}</p>
        </div>
        <div class="table-responsive">
            <table class="data-table">
                <thead>
                    <tr>
                        <th>Text</th>
                        <th>Sentiment</th>
                        <th>Confidence</th>
                        <th>Issues</th>
                    </tr>
                </thead>
                <tbody>
                    ${data.results.map(item => `
                        <tr>
                            <td>${item.text.substring(0, 50)}...</td>
                            <td><span class="badge badge-${item.sentiment}">${item.sentiment}</span></td>
                            <td>${item.confidence}%</td>
                            <td>${item.issues.join(', ')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

/**
 * Process Voice File
 */
async function processVoiceFile(filePath) {
    showNotification('Processing voice file...', 'info');
    
    try {
        const response = await fetch('php/api/transcribe.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ file_path: filePath })
        });
        
        const result = await response.json();
        
        if (result.success) {
            document.getElementById('textInput').value = result.text;
            document.getElementById('analyzeBtn').click();
        } else {
            showNotification(result.error || 'Transcription failed', 'error');
        }
    } catch (error) {
        console.error('Transcription error:', error);
        showNotification('Error processing voice file', 'error');
    }
}

/**
 * Initialize Voice Analysis
 */
function initVoiceAnalysis() {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
        console.warn('Voice recording not supported');
        return;
    }
    
    let mediaRecorder;
    let audioChunks = [];
    
    const recordBtn = document.getElementById('recordVoice');
    if (recordBtn) {
        recordBtn.addEventListener('click', async function() {
            if (!mediaRecorder) {
                // Start recording
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                    mediaRecorder = new MediaRecorder(stream);
                    
                    mediaRecorder.ondataavailable = event => {
                        audioChunks.push(event.data);
                    };
                    
                    mediaRecorder.onstop = () => {
                        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                        const audioUrl = URL.createObjectURL(audioBlob);
                        const audio = new Audio(audioUrl);
                        
                        // Upload recorded audio
                        const file = new File([audioBlob], 'recording.wav', { type: 'audio/wav' });
                        uploadFile(file, 'voice');
                        
                        audioChunks = [];
                    };
                    
                    mediaRecorder.start();
                    this.innerHTML = '<i class="fas fa-stop"></i> Stop Recording';
                    this.classList.add('recording');
                    
                } catch (error) {
                    console.error('Recording error:', error);
                    showNotification('Could not access microphone', 'error');
                }
            } else {
                // Stop recording
                mediaRecorder.stop();
                mediaRecorder.stream.getTracks().forEach(track => track.stop());
                mediaRecorder = null;
                this.innerHTML = '<i class="fas fa-microphone"></i> Start Recording';
                this.classList.remove('recording');
            }
        });
    }
}