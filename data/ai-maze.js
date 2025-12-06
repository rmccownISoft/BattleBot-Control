// AI Maze Navigator
// Uses OpenAI API to convert natural language maze descriptions into robot programs

let apiKey = localStorage.getItem('openai_api_key') || '';
let currentProgram = [];
let isEditing = false;

// DOM Elements
const elements = {
  apiKey: document.getElementById('apiKey'),
  saveKey: document.getElementById('saveKey'),
  keyStatus: document.getElementById('keyStatus'),
  blockSize: document.getElementById('blockSize'),
  speed: document.getElementById('speed'),
  userInput: document.getElementById('userInput'),
  sendBtn: document.getElementById('sendBtn'),
  messages: document.getElementById('messages'),
  programSteps: document.getElementById('programSteps'),
  programSection: document.getElementById('program-section'),
  runProgram: document.getElementById('runProgram'),
  editProgram: document.getElementById('editProgram'),
  newPath: document.getElementById('newPath'),
  status: document.getElementById('status')
};

// Initialize
if (apiKey) {
  elements.keyStatus.textContent = '✓ Saved';
  updateStatus('Ready! Describe your maze path.');
}

// Event Listeners
elements.saveKey.addEventListener('click', saveApiKey);
elements.sendBtn.addEventListener('click', sendToAI);
elements.userInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.ctrlKey) {
    sendToAI();
  }
});
elements.runProgram.addEventListener('click', runProgram);
elements.editProgram.addEventListener('click', toggleEdit);
elements.newPath.addEventListener('click', resetForNewPath);

// Save API Key
function saveApiKey() {
  const key = elements.apiKey.value.trim();
  if (!key) {
    alert('Please enter an API key');
    return;
  }
  
  if (!key.startsWith('sk-')) {
    alert('OpenAI API keys start with "sk-"');
    return;
  }
  
  apiKey = key;
  localStorage.setItem('openai_api_key', key);
  elements.keyStatus.textContent = '✓ Saved';
  updateStatus('API key saved! Now describe your maze path.');
}

// Send to AI
async function sendToAI() {
  const userMessage = elements.userInput.value.trim();
  
  if (!userMessage) {
    alert('Please describe the maze path');
    return;
  }
  
  if (!apiKey) {
    alert('Please enter and save your OpenAI API key first');
    return;
  }
  
  // Add user message to chat
  addMessage('user', userMessage);
  elements.userInput.value = '';
  elements.sendBtn.disabled = true;
  updateStatus('Asking AI to create robot program...');
  
  try {
    const blockSize = parseInt(elements.blockSize.value);
    const speed = parseInt(elements.speed.value);
    
    // Call OpenAI API
    const response = await callOpenAI(userMessage, blockSize, speed);
    
    // Add AI response to chat
    addMessage('ai', response.explanation);
    
    // Parse and display program
    currentProgram = response.program;
    displayProgram();
    elements.programSection.style.display = 'block';
    updateStatus('Program ready! Review and click "Run on Robot" when ready.');
    
  } catch (error) {
    console.error('Error:', error);
    addMessage('error', `Error: ${error.message}`);
    updateStatus('Error occurred. Please try again.');
  } finally {
    elements.sendBtn.disabled = false;
  }
}

// Call OpenAI API
async function callOpenAI(userMessage, blockSize, speed) {
  const systemPrompt = `You are a robot programming assistant. The robot can execute these commands:
- FORWARD: Move forward
- BACKWARD: Move backward  
- LEFT: Turn left (in place)
- RIGHT: Turn right (in place)
- STOP: Stop all movement

The user will describe a path through a maze using "blocks" as the unit. 
Each block is ${blockSize}cm. The robot moves at speed ${speed} (0-1023 scale).

Your job:
1. Understand their path description
2. Convert it to a sequence of robot commands
3. Calculate timing: estimate the robot needs about 1 second per ${blockSize}cm at medium speed
4. For turns, use 0.5 seconds as default
5. Respond with JSON in this EXACT format:

{
  "explanation": "Brief explanation of what you understood and the program you created",
  "program": [
    {"action": "FORWARD", "seconds": 2.0, "speed": ${speed}},
    {"action": "LEFT", "seconds": 0.5, "speed": 300},
    {"action": "FORWARD", "seconds": 1.5, "speed": ${speed}},
    {"action": "STOP", "seconds": 0.5, "speed": 0}
  ]
}

IMPORTANT: 
- Speed for FORWARD/BACKWARD should be the provided speed (${speed})
- Speed for turns (LEFT/RIGHT) should be lower (300-400) for better control
- Always end with STOP
- Scale seconds based on number of blocks mentioned
- Only respond with valid JSON, nothing else`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'API request failed');
  }
  
  const data = await response.json();
  const aiResponse = data.choices[0].message.content.trim();
  
  // Parse JSON response
  try {
    return JSON.parse(aiResponse);
  } catch (e) {
    // Try to extract JSON if AI added extra text
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Could not parse AI response as JSON');
  }
}

// Add message to chat
function addMessage(role, text) {
  const div = document.createElement('div');
  div.className = `message ${role}`;
  
  const roleLabel = document.createElement('div');
  roleLabel.className = 'role';
  roleLabel.textContent = role === 'user' ? 'You' : role === 'ai' ? 'AI Assistant' : 'Error';
  
  const content = document.createElement('div');
  content.textContent = text;
  
  div.appendChild(roleLabel);
  div.appendChild(content);
  elements.messages.appendChild(div);
  
  // Scroll to bottom
  elements.messages.scrollTop = elements.messages.scrollHeight;
}

// Display program
function displayProgram() {
  elements.programSteps.innerHTML = '';
  
  currentProgram.forEach((step, index) => {
    const div = document.createElement('div');
    div.className = 'program-step';
    if (isEditing) div.classList.add('editable-step');
    
    div.innerHTML = `
      <span class="step-number">${index + 1}.</span>
      <span class="step-action">${getActionEmoji(step.action)} ${step.action}</span>
      <span class="step-duration">
        ${isEditing ? 
          `<input type="number" class="inline-edit" data-index="${index}" data-field="seconds" 
                  value="${step.seconds}" min="0.1" max="10" step="0.1"> sec` :
          `${step.seconds}s`
        }
      </span>
      <span class="step-speed">Speed: ${step.speed}</span>
    `;
    
    elements.programSteps.appendChild(div);
  });
  
  // Add event listeners for editable fields
  if (isEditing) {
    document.querySelectorAll('.inline-edit').forEach(input => {
      input.addEventListener('change', (e) => {
        const index = parseInt(e.target.dataset.index);
        const field = e.target.dataset.field;
        currentProgram[index][field] = parseFloat(e.target.value);
      });
    });
  }
}

// Get action emoji
function getActionEmoji(action) {
  const emojis = {
    'FORWARD': '⬆️',
    'BACKWARD': '⬇️',
    'LEFT': '⬅️',
    'RIGHT': '➡️',
    'STOP': '⏹️'
  };
  return emojis[action] || '•';
}

// Toggle edit mode
function toggleEdit() {
  isEditing = !isEditing;
  elements.editProgram.textContent = isEditing ? '✓ Done Editing' : '✏️ Modify';
  displayProgram();
}

// Reset for new path
function resetForNewPath() {
  elements.messages.innerHTML = '';
  elements.programSection.style.display = 'none';
  currentProgram = [];
  isEditing = false;
  elements.editProgram.textContent = '✏️ Modify';
  updateStatus('Ready for a new maze path!');
}

// Run program on robot
async function runProgram() {
  if (currentProgram.length === 0) {
    alert('No program to run');
    return;
  }
  
  updateStatus('Sending program to robot...');
  elements.runProgram.disabled = true;
  
  try {
    const response = await fetch('/program', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        program: currentProgram,
        motorCompensation: 0
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send program to robot');
    }
    
    const result = await response.text();
    updateStatus('✓ Program running on robot!\n' + result);
    
    // Calculate total duration
    const totalSeconds = currentProgram.reduce((sum, step) => sum + step.seconds, 0);
    setTimeout(() => {
      updateStatus('Program completed!');
      elements.runProgram.disabled = false;
    }, totalSeconds * 1000);
    
  } catch (error) {
    console.error('Error:', error);
    updateStatus('Error: ' + error.message);
    elements.runProgram.disabled = false;
    alert('Failed to send program to robot: ' + error.message);
  }
}

// Update status
function updateStatus(message) {
  elements.status.textContent = message;
}
