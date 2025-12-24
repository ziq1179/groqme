// State management
let messages = [];
let isLoading = false;
let currentChatId = null;
let chatHistory = [];
let attachedFiles = [];
let ocrResults = {}; // Store OCR results for each file
let currentUser = null; // Store current user email

// DOM elements
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const modelSelect = document.getElementById('modelSelect');
const temperatureSlider = document.getElementById('temperatureSlider');
const tempValue = document.getElementById('tempValue');
const maxTokensInput = document.getElementById('maxTokensInput');
const settingsToggle = document.getElementById('settingsToggle');
const settingsPanel = document.getElementById('settingsPanel');
const newChatBtn = document.getElementById('newChatBtn');
const allChatsBtn = document.getElementById('allChatsBtn');
const chatHistorySidebar = document.getElementById('chatHistorySidebar');
const closeHistoryBtn = document.getElementById('closeHistoryBtn');
const chatHistoryList = document.getElementById('chatHistoryList');
const menuToggle = document.getElementById('menuToggle');
const attachBtn = document.getElementById('attachBtn');
const fileInput = document.getElementById('fileInput');
const attachedFilesContainer = document.getElementById('attachedFiles');
const authModal = document.getElementById('authModal');
const appContainer = document.getElementById('appContainer');
const authForm = document.getElementById('authForm');
const authTabs = document.querySelectorAll('.auth-tab');
const nameGroup = document.getElementById('nameGroup');
const authSubmitText = document.getElementById('authSubmitText');
const authError = document.getElementById('authError');
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    setupAuthListeners();
});

// Authentication Functions
function checkAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        initializeApp();
    } else {
        showAuthModal();
    }
}

function showAuthModal() {
    authModal.style.display = 'flex';
    appContainer.style.display = 'none';
}

function hideAuthModal() {
    authModal.style.display = 'none';
    appContainer.style.display = 'flex';
}

function setupAuthListeners() {
    // Tab switching
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            const isSignup = tab.dataset.tab === 'signup';
            nameGroup.style.display = isSignup ? 'block' : 'none';
            authSubmitText.textContent = isSignup ? 'Sign Up' : 'Sign In';
            authError.textContent = '';
        });
    });
    
    // Form submission
    authForm.addEventListener('submit', handleAuth);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
}

function handleAuth(e) {
    e.preventDefault();
    
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    const name = document.getElementById('authName').value.trim();
    const isSignup = document.querySelector('.auth-tab.active').dataset.tab === 'signup';
    
    // Basic email validation
    if (!isValidEmail(email)) {
        showAuthError('Please enter a valid email address');
        return;
    }
    
    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters');
        return;
    }
    
    // In a real app, you'd verify with a backend
    // For now, we'll use localStorage to store user data
    const userKey = `user_${email}`;
    
    if (isSignup) {
        // Check if user already exists
        if (localStorage.getItem(userKey)) {
            showAuthError('An account with this email already exists');
            return;
        }
        
        // Create new user
        const userData = {
            email: email,
            name: name || email.split('@')[0],
            password: btoa(password), // Simple encoding (not secure, but works for demo)
            createdAt: new Date().toISOString()
        };
        
        localStorage.setItem(userKey, JSON.stringify(userData));
        currentUser = { email: email, name: userData.name };
    } else {
        // Sign in
        const userDataStr = localStorage.getItem(userKey);
        if (!userDataStr) {
            showAuthError('No account found with this email');
            return;
        }
        
        const userData = JSON.parse(userDataStr);
        if (btoa(password) !== userData.password) {
            showAuthError('Incorrect password');
            return;
        }
        
        currentUser = { email: email, name: userData.name };
    }
    
    // Save current user session
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Initialize app
    initializeApp();
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        currentUser = null;
        messages = [];
        chatHistory = [];
        attachedFiles = [];
        ocrResults = {};
        showAuthModal();
    }
}

function showAuthError(message) {
    authError.textContent = message;
    authError.style.display = 'block';
    setTimeout(() => {
        authError.style.display = 'none';
    }, 5000);
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function initializeApp() {
    hideAuthModal();
    updateUserDisplay();
    loadChatHistory();
    loadModels();
    setupEventListeners();
    updateGreeting();
    createNewChat();
}

function updateUserDisplay() {
    if (currentUser) {
        const initials = currentUser.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
        
        userAvatar.textContent = initials;
        userAvatar.title = currentUser.email;
        userName.textContent = currentUser.name;
    }
}

// Event listeners
function setupEventListeners() {
    sendBtn.addEventListener('click', sendMessage);
    newChatBtn.addEventListener('click', createNewChat);
    allChatsBtn.addEventListener('click', toggleChatHistory);
    closeHistoryBtn.addEventListener('click', toggleChatHistory);
    menuToggle.addEventListener('click', toggleChatHistory);
    settingsToggle.addEventListener('click', toggleSettings);
    attachBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    temperatureSlider.addEventListener('input', (e) => {
        tempValue.textContent = e.target.value;
    });

    // Auto-resize textarea
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 200) + 'px';
    });
}

// Update greeting based on time of day
function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = 'afternoon';
    if (hour < 12) greeting = 'morning';
    else if (hour >= 18) greeting = 'evening';
    
    const greetingEl = document.getElementById('greeting');
    if (greetingEl) {
        greetingEl.textContent = greeting;
    }
    
    const userNameEl = document.getElementById('userName');
    if (userNameEl && currentUser) {
        userNameEl.textContent = currentUser.name;
    }
}

// Toggle chat history sidebar
function toggleChatHistory() {
    chatHistorySidebar.classList.toggle('open');
}

// Toggle settings panel
function toggleSettings() {
    settingsPanel.classList.toggle('open');
    settingsToggle.classList.toggle('active');
}

// Load available models
async function loadModels() {
    try {
        const response = await fetch('/api/models');
        const data = await response.json();
        
        if (data.models) {
            modelSelect.innerHTML = '';
            data.models.forEach(model => {
                const option = document.createElement('option');
                option.value = model.id;
                option.textContent = model.name;
                modelSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load models:', error);
    }
}

// Chat History Management (User-specific)
function loadChatHistory() {
    if (!currentUser) return;
    
    const historyKey = `groqChatHistory_${currentUser.email}`;
    const saved = localStorage.getItem(historyKey);
    if (saved) {
        chatHistory = JSON.parse(saved);
        renderChatHistory();
    } else {
        chatHistory = [];
    }
}

function saveChatHistory() {
    if (!currentUser) return;
    
    const historyKey = `groqChatHistory_${currentUser.email}`;
    localStorage.setItem(historyKey, JSON.stringify(chatHistory));
    renderChatHistory();
}

function renderChatHistory() {
    chatHistoryList.innerHTML = '';
    
    // Sort by date (newest first)
    const sorted = [...chatHistory].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sorted.forEach(chat => {
        const item = document.createElement('div');
        item.className = 'chat-history-item';
        if (chat.id === currentChatId) {
            item.classList.add('active');
        }
        
        item.innerHTML = `
            <div class="chat-history-item-title">${chat.title || 'New Chat'}</div>
            <div class="chat-history-item-date">${formatDate(chat.date)}</div>
            <button class="chat-history-item-delete" onclick="deleteChat('${chat.id}')">×</button>
        `;
        
        item.addEventListener('click', (e) => {
            if (!e.target.classList.contains('chat-history-item-delete')) {
                loadChat(chat.id);
            }
        });
        
        chatHistoryList.appendChild(item);
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
}

function createNewChat() {
    currentChatId = 'chat_' + Date.now();
    messages = [];
    attachedFiles = [];
    clearAttachedFiles();
    chatMessages.innerHTML = `
        <div class="welcome-message">
            <h1>Good <span id="greeting">${getGreeting()}</span>, <span id="userName">${currentUser?.name || 'User'}</span></h1>
            <p>How can I help you today?</p>
        </div>
    `;
    updateGreeting();
    messageInput.focus();
    toggleChatHistory(); // Close sidebar on mobile
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour >= 18) return 'evening';
    return 'afternoon';
}

function loadChat(chatId) {
    const chat = chatHistory.find(c => c.id === chatId);
    if (!chat) return;
    
    currentChatId = chatId;
    messages = chat.messages || [];
    attachedFiles = [];
    clearAttachedFiles();
    
    chatMessages.innerHTML = '';
    messages.forEach(msg => {
        addMessage(msg.role, msg.content, false);
    });
    
    renderChatHistory();
    toggleChatHistory(); // Close sidebar on mobile
}

function deleteChat(chatId) {
    if (confirm('Are you sure you want to delete this chat?')) {
        chatHistory = chatHistory.filter(c => c.id !== chatId);
        saveChatHistory();
        
        if (currentChatId === chatId) {
            createNewChat();
        }
    }
}

// Handle file selection
async function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    for (const file of files) {
        if (!attachedFiles.find(f => f.name === file.name && f.size === file.size)) {
            attachedFiles.push(file);
            
            // If it's an image, process OCR
            if (file.type.startsWith('image/')) {
                await processImageOCR(file);
            }
        }
    }
    renderAttachedFiles();
    fileInput.value = ''; // Reset input to allow selecting same file again
}

// Process OCR on image
async function processImageOCR(file) {
    const fileId = `${file.name}_${file.size}`;
    
    // Show processing status
    updateFileOCRStatus(fileId, 'processing', 'Reading text from image...');
    
    try {
        // Use Tesseract.js to extract text
        const { data: { text } } = await Tesseract.recognize(file, 'eng', {
            logger: m => {
                if (m.status === 'recognizing text') {
                    const progress = Math.round(m.progress * 100);
                    updateFileOCRStatus(fileId, 'processing', `Reading text... ${progress}%`);
                }
            }
        });
        
        const extractedText = text.trim();
        
        if (extractedText) {
            ocrResults[fileId] = extractedText;
            updateFileOCRStatus(fileId, 'success', 'Text extracted');
        } else {
            ocrResults[fileId] = '';
            updateFileOCRStatus(fileId, 'no-text', 'No text found in image');
        }
    } catch (error) {
        console.error('OCR Error:', error);
        ocrResults[fileId] = '';
        updateFileOCRStatus(fileId, 'error', 'Failed to read image');
    }
    
    renderAttachedFiles();
}

// Update OCR status for a file
function updateFileOCRStatus(fileId, status, message) {
    const fileItem = document.querySelector(`[data-file-id="${fileId}"]`);
    if (fileItem) {
        const statusEl = fileItem.querySelector('.ocr-status');
        if (statusEl) {
            statusEl.className = `ocr-status ocr-${status}`;
            statusEl.textContent = message;
        }
    }
}

// Get file ID
function getFileId(file) {
    return `${file.name}_${file.size}`;
}

// Render attached files
function renderAttachedFiles() {
    attachedFilesContainer.innerHTML = '';
    
    if (attachedFiles.length === 0) {
        attachedFilesContainer.style.display = 'none';
        return;
    }
    
    attachedFilesContainer.style.display = 'block';
    
    attachedFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'attached-file-item';
        const fileId = getFileId(file);
        fileItem.setAttribute('data-file-id', fileId);
        
        const fileIcon = getFileIcon(file.type);
        const fileSize = formatFileSize(file.size);
        const isImage = file.type.startsWith('image/');
        const ocrResult = ocrResults[fileId];
        
        // Determine OCR status
        let ocrStatusHtml = '';
        if (isImage) {
            let statusClass = 'ocr-processing';
            let statusText = 'Processing image...';
            
            if (ocrResult !== undefined) {
                if (ocrResult) {
                    statusClass = 'ocr-success';
                    statusText = '✓ Text extracted';
                } else {
                    statusClass = 'ocr-no-text';
                    statusText = 'No text found';
                }
            }
            
            ocrStatusHtml = `<div class="ocr-status ${statusClass}">${statusText}</div>`;
        }
        
        fileItem.innerHTML = `
            <div class="attached-file-icon">${fileIcon}</div>
            <div class="attached-file-info">
                <div class="attached-file-name">${file.name}</div>
                <div class="attached-file-size">${fileSize}</div>
                ${ocrStatusHtml}
            </div>
            <button class="attached-file-remove" onclick="removeAttachedFile(${index})" title="Remove file">×</button>
        `;
        
        attachedFilesContainer.appendChild(fileItem);
    });
}

// Get file icon based on file type
function getFileIcon(fileType) {
    if (fileType.startsWith('image/')) return '🖼️';
    if (fileType.startsWith('video/')) return '🎥';
    if (fileType.startsWith('audio/')) return '🎵';
    if (fileType.includes('pdf')) return '📄';
    if (fileType.includes('word') || fileType.includes('document')) return '📝';
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊';
    if (fileType.includes('zip') || fileType.includes('archive')) return '📦';
    if (fileType.includes('code') || fileType.includes('text')) return '💻';
    return '📎';
}

// Format file size
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Remove attached file
function removeAttachedFile(index) {
    const file = attachedFiles[index];
    if (file) {
        const fileId = getFileId(file);
        delete ocrResults[fileId];
    }
    attachedFiles.splice(index, 1);
    renderAttachedFiles();
}

// Clear attached files
function clearAttachedFiles() {
    attachedFiles = [];
    ocrResults = {};
    renderAttachedFiles();
}

// Send message
async function sendMessage() {
    const message = messageInput.value.trim();
    
    if ((!message && attachedFiles.length === 0) || isLoading) {
        return;
    }

    // Remove welcome message if present
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }

    // Build message content with file info and OCR text
    let messageContent = message;
    if (attachedFiles.length > 0) {
        const fileInfoParts = [];
        
        attachedFiles.forEach(file => {
            const fileId = getFileId(file);
            const ocrText = ocrResults[fileId];
            
            if (file.type.startsWith('image/') && ocrText) {
                // Include OCR text for images
                fileInfoParts.push(`📷 Image: ${file.name}\nExtracted text from image:\n${ocrText}`);
            } else {
                // Regular file info
                fileInfoParts.push(`📎 ${file.name} (${formatFileSize(file.size)})`);
            }
        });
        
        const fileInfo = fileInfoParts.join('\n\n');
        messageContent = messageContent ? `${messageContent}\n\n${fileInfo}` : fileInfo;
    }

    // Add user message to chat
    addMessage('user', messageContent);
    messageInput.value = '';
    messageInput.style.height = 'auto';
    
    // Clear attached files after sending
    const filesToSend = [...attachedFiles];
    clearAttachedFiles();

    // Set loading state
    isLoading = true;
    sendBtn.disabled = true;

    // Add user message to state FIRST
    messages.push({
        role: 'user',
        content: messageContent,
        files: filesToSend.map(f => ({
            name: f.name,
            size: f.size,
            type: f.type
        }))
    });

    // Prepare messages for API (now includes the new user message)
    const apiMessages = messages.map(msg => ({
        role: msg.role,
        content: msg.content
    }));

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                messages: apiMessages,
                model: modelSelect.value,
                temperature: parseFloat(temperatureSlider.value),
                max_tokens: parseInt(maxTokensInput.value)
            })
        });

        const data = await response.json();

        if (!response.ok) {
            const errorMsg = data.error || data.message || `HTTP ${response.status}: ${response.statusText}`;
            const details = data.details ? `\n\nDetails: ${JSON.stringify(data.details, null, 2)}` : '';
            throw new Error(errorMsg + details);
        }

        if (data.success) {
            // Add assistant response to chat
            addMessage('assistant', data.response);
            
            // Add to messages state
            messages.push({
                role: 'assistant',
                content: data.response
            });

            // Save to chat history
            saveCurrentChat();
        } else {
            throw new Error(data.error || 'Failed to get response');
        }
    } catch (error) {
        console.error('Error:', error);
        let errorMessage = error.message || 'Unknown error occurred';
        
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            errorMessage = 'Network error: Could not connect to server. Make sure the server is running.';
        }
        
        addMessage('assistant', `❌ Error: ${errorMessage}\n\nPlease check:\n- Your API key is valid\n- The server is running\n- Your internet connection`);
    } finally {
        isLoading = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// Save current chat to history
function saveCurrentChat() {
    if (!currentChatId || messages.length === 0) return;
    
    const chatTitle = messages[0]?.content?.substring(0, 50) || 'New Chat';
    const existingIndex = chatHistory.findIndex(c => c.id === currentChatId);
    
    const chatData = {
        id: currentChatId,
        title: chatTitle,
        messages: messages,
        date: new Date().toISOString()
    };
    
    if (existingIndex >= 0) {
        chatHistory[existingIndex] = chatData;
    } else {
        chatHistory.push(chatData);
    }
    
    saveChatHistory();
}

// Add message to chat
function addMessage(role, content, saveToHistory = true) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'user' ? '👤' : '🤖';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    // Format message content (support markdown-like formatting)
    contentDiv.innerHTML = formatMessage(content);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    if (saveToHistory) {
        saveCurrentChat();
    }
}

// Format message content
function formatMessage(content) {
    // Escape HTML first
    let formatted = escapeHtml(content);
    
    // Convert code blocks
    formatted = formatted.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre><code>${escapeHtml(code.trim())}</code></pre>`;
    });
    
    // Convert inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code>$1</code>');
    
    // Convert line breaks
    formatted = formatted.replace(/\n/g, '<br>');
    
    return formatted;
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions available globally
window.deleteChat = deleteChat;
window.removeAttachedFile = removeAttachedFile;
