const programEl = document.getElementById('program');
const statusEl = document.getElementById('status');

// Motor compensation state (percentage: -20 to +20)
let motorCompensation = 0;
const compensationValueEl = document.getElementById('compensationValue');
const compensateLeftBtn = document.getElementById('compensateLeft');
const compensateRightBtn = document.getElementById('compensateRight');
const resetCompensationBtn = document.getElementById('resetCompensation');

function updateCompensationDisplay() {
  const sign = motorCompensation > 0 ? '+' : '';
  compensationValueEl.textContent = `${sign}${motorCompensation}%`;
  
  // Visual feedback for direction
  if (motorCompensation < 0) {
    compensationValueEl.style.color = '#0056b3'; // Blue for left
  } else if (motorCompensation > 0) {
    compensationValueEl.style.color = '#0056b3'; // Blue for right
  } else {
    compensationValueEl.style.color = '#000'; // Black for neutral
  }
}

// Motor compensation controls
compensateLeftBtn.onclick = () => {
  if (motorCompensation > -20) {
    motorCompensation--;
    updateCompensationDisplay();
  }
};

compensateRightBtn.onclick = () => {
  if (motorCompensation < 20) {
    motorCompensation++;
    updateCompensationDisplay();
  }
};

resetCompensationBtn.onclick = () => {
  motorCompensation = 0;
  updateCompensationDisplay();
};

function makeItem(action, seconds=1.0, speed='slow') {
  const li = document.createElement('li');
  li.draggable = true;
  const speedField = action === 'STOP' ? '' : `
    <label>speed 
      <select>
        <option value="600" ${speed === 'slow' || speed === 600 ? 'selected' : ''}>🐢 Slow</option>
        <option value="800" ${speed === 'normal' || speed === 800 ? 'selected' : ''}>🚶 Normal</option>
        <option value="1000" ${speed === 'fast' || speed === 1000 ? 'selected' : ''}>🏃 Fast</option>
      </select>
    </label>`;
  li.innerHTML = `
    <span class="handle">☰</span>
    <strong>${action}</strong>
    <label>seconds <input type="number" step="0.5" min="0.5" value="${seconds}"></label>
    ${speedField}
    <button class="del">✖</button>
  `;
  li.querySelector('.del').onclick = () => li.remove();
  
  // Handle dragging existing items for reordering
  li.addEventListener('dragstart', e => {
    e.dataTransfer.effectAllowed = 'move';
    li.setAttribute('dragging','');
  });
  li.addEventListener('dragend', e => li.removeAttribute('dragging'));
  
  // Touch support for reordering - only on handle
  const handle = li.querySelector('.handle');
  handle.addEventListener('touchstart', e => {
    e.stopPropagation();
    touchStartEl = li;
    li.setAttribute('dragging','');
    
    touchClone = li.cloneNode(true);
    touchClone.style.position = 'fixed';
    touchClone.style.pointerEvents = 'none';
    touchClone.style.opacity = '0.7';
    touchClone.style.zIndex = '1000';
    touchClone.style.width = li.offsetWidth + 'px';
    document.body.appendChild(touchClone);
    
    const touch = e.touches[0];
    const rect = li.getBoundingClientRect();
    touchClone.style.left = rect.left + 'px';
    touchClone.style.top = touch.clientY - rect.height/2 + 'px';
  });
  
  return li;
}

// Touch support variables
let touchStartEl = null;
let touchClone = null;

// Drag from palette buttons
document.getElementById('palette').addEventListener('dragstart', e => {
  const action = e.target.dataset.action;
  if (action) {
    e.dataTransfer.setData('action', action);
    e.dataTransfer.effectAllowed = 'copy';
  }
});

// Touch support for palette buttons
document.getElementById('palette').addEventListener('touchstart', e => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  touchStartEl = btn;
  
  // Create visual clone
  touchClone = btn.cloneNode(true);
  touchClone.style.position = 'fixed';
  touchClone.style.pointerEvents = 'none';
  touchClone.style.opacity = '0.7';
  touchClone.style.zIndex = '1000';
  document.body.appendChild(touchClone);
  
  const touch = e.touches[0];
  touchClone.style.left = touch.clientX - 50 + 'px';
  touchClone.style.top = touch.clientY - 25 + 'px';
});

document.addEventListener('touchmove', e => {
  if (!touchClone) return;
  e.preventDefault();
  const touch = e.touches[0];
  touchClone.style.left = touch.clientX - 50 + 'px';
  touchClone.style.top = touch.clientY - 25 + 'px';
}, { passive: false });

document.addEventListener('touchend', e => {
  if (!touchClone || !touchStartEl) return;
  
  const touch = e.changedTouches[0];
  const dropTarget = document.elementFromPoint(touch.clientX, touch.clientY);
  
  if (dropTarget && (dropTarget === programEl || programEl.contains(dropTarget))) {
    // Check if dragging from palette or reordering existing item
    if (touchStartEl.tagName === 'BUTTON') {
      // From palette - create new item
      const action = touchStartEl.dataset.action;
      if (action) {
        const newItem = makeItem(action, 1.0, 'slow');
        const items = [...programEl.children];
        const after = items.find(child => {
          const r = child.getBoundingClientRect();
          return touch.clientY <= r.top + r.height/2;
        });
        programEl.insertBefore(newItem, after || null);
      }
    } else if (touchStartEl.tagName === 'LI') {
      // Reordering existing item
      const items = [...programEl.children];
      const after = items.find(child => {
        if (child === touchStartEl) return false;
        const r = child.getBoundingClientRect();
        return touch.clientY <= r.top + r.height/2;
      });
      programEl.insertBefore(touchStartEl, after || null);
    }
  }
  
  touchStartEl.removeAttribute('dragging');
  document.body.removeChild(touchClone);
  touchClone = null;
  touchStartEl = null;
});

// Prevent default to allow drop
programEl.addEventListener('dragover', e => {
  e.preventDefault();
  const dragging = document.querySelector('li[dragging]');
  if (dragging) {
    // Reordering existing items
    const items = [...programEl.children];
    const after = items.find(child => {
      if (child === dragging) return false;
      const r = child.getBoundingClientRect();
      return e.clientY <= r.top + r.height/2;
    });
    programEl.insertBefore(dragging, after || null);
  }
});

// Handle drop from palette
programEl.addEventListener('drop', e => {
  e.preventDefault();
  const action = e.dataTransfer.getData('action');
  if (action) {
    // Dragging from palette - create new item
    const newItem = makeItem(action, 1.0, 'slow');
    const items = [...programEl.children].filter(child => !child.hasAttribute('dragging'));
    const after = items.find(child => {
      const r = child.getBoundingClientRect();
      return e.clientY <= r.top + r.height/2;
    });
    programEl.insertBefore(newItem, after || null);
  }
});

function serialize() {
  return {
    program: [...programEl.children].map(li => {
      const action = li.querySelector('strong').textContent;
      const secondsInput = li.querySelector('input[type="number"]');
      const speedSelect = li.querySelector('select');
      const seconds = parseFloat(secondsInput.value || '1');
      const speed = speedSelect ? parseInt(speedSelect.value, 10) : 0;
      return { action, seconds, speed };
    }),
    motorCompensation: motorCompensation
  };
}

document.getElementById('run').onclick = async () => {
  const programData = serialize();
  statusEl.textContent = 'Sending program...';
  
  try {
    const response = await fetch('/program', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(programData)
    });
    
    if (response.ok) {
      statusEl.textContent = 'Program running!\n' + JSON.stringify(programData, null, 2);
    } else {
      const errorText = await response.text();
      statusEl.textContent = 'Error: ' + response.statusText + '\n' + errorText;
    }
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  }
};

document.getElementById('stop').onclick = async () => {
  statusEl.textContent = 'Stopping program...';
  
  try {
    const response = await fetch('/program/stop', { method: 'POST' });
    if (response.ok) {
      statusEl.textContent = 'Program stopped';
    } else {
      statusEl.textContent = 'Stop error: ' + response.statusText;
    }
  } catch (err) {
    statusEl.textContent = 'Stop error: ' + err.message;
  }
};

// Clear all program items
document.getElementById('startOver').onclick = () => {
  programEl.innerHTML = '';
  statusEl.textContent = 'idle';
};
