/**
 * DREAMSCAPE UI Library - Basic Usage Examples
 * TypeScript examples for common use cases
 */

import { 
  createUIManager, 
  createMenu, 
  createPanel, 
  createTabs, 
  createForm,
  UIManager,
  MenuAPI,
  PanelAPI,
  TabsAPI,
  FormAPI,
} from '../src/index.js';

// ============================================================================
// 1. Basic Setup
// ============================================================================

// Minimal setup
const ui = createUIManager();

// With custom configuration
const customUI = createUIManager({
  container: document.body,
  theme: 'dark',
  language: 'en',
  reducedMotion: false,
  highContrast: false,
  debug: true,
  customProperties: {
    '--ui-color-primary': '#e86c8c', // Custom brand color
    '--ui-font-sans': '"Inter", system-ui, sans-serif',
  },
});

// ============================================================================
// 2. Main Menu with Game Flow
// ============================================================================

interface GameState {
  hasSave: boolean;
  currentMode: 'journey' | 'infinite' | null;
}

const gameState: GameState = {
  hasSave: localStorage.getItem('dreamscape_save') !== null,
  currentMode: null,
};

const mainMenu = createMenu(customUI, 'main', {
  title: 'DREAMSCAPE',
  subtitle: 'Enter the dream world',
  buttons: [
    { 
      text: 'Continue', 
      variant: 'primary', 
      size: 'lg',
      disabled: !gameState.hasSave,
      onClick: () => {
        mainMenu.hide();
        startGame('continue');
      }
    },
    { 
      text: 'New Journey', 
      variant: 'secondary',
      onClick: () => {
        mainMenu.hide();
        startGame('journey');
      }
    },
    { 
      text: 'Infinite Dream', 
      variant: 'secondary',
      onClick: () => {
        mainMenu.hide();
        startGame('infinite');
      }
    },
    { 
      text: 'Settings', 
      variant: 'ghost',
      onClick: () => {
        mainMenu.hide();
        settingsPanel.show();
      }
    },
    { 
      text: 'About', 
      variant: 'ghost',
      onClick: () => showAbout()
    },
  ],
  closable: false,
});

// Show on load
mainMenu.show();

function startGame(mode: 'continue' | 'journey' | 'infinite'): void {
  console.log('Starting game:', mode);
  // Hide loading after game init
  customUI.showLoading({ title: 'DREAMSCAPE', text: 'Loading...', indeterminate: true });
  // Simulate game load
  setTimeout(() => {
    customUI.hideLoading();
    // Game would start here
  }, 2000);
}

function showAbout(): void {
  const aboutPanel = createPanel(customUI, 'about', {
    title: 'About DREAMSCAPE',
    content: `
      <div style="color: #a8b8c3; line-height: 1.6;">
        <p><strong>DREAMSCAPE v1.0</strong></p>
        <p>A surreal exploration game with dual rendering modes.</p>
        <p>Explore infinite dream worlds, solve symbol-based puzzles, and uncover the mysteries of the dreamscape.</p>
        <hr style="border-color: #2d3340; margin: 1rem 0;">
        <p style="font-size: 0.875rem; color: #6b7a8a;">Created for the DREAMSCAPE test specification.</p>
      </div>
    `,
    position: 'center',
    width: '400px',
  });
  aboutPanel.show();
}

// ============================================================================
// 3. Pause Menu
// ============================================================================

const pauseMenu = createMenu(customUI, 'pause', {
  title: 'PAUSED',
  buttons: [
    { text: 'Resume', variant: 'primary', onClick: () => pauseMenu.hide() },
    { text: 'Settings', variant: 'secondary', onClick: () => { pauseMenu.hide(); settingsPanel.show(); } },
    { text: 'Restart', variant: 'secondary', onClick: () => { pauseMenu.hide(); startGame(gameState.currentMode || 'journey'); } },
    { text: 'Main Menu', variant: 'ghost', onClick: () => { pauseMenu.hide(); mainMenu.show(); } },
    { text: 'Quit Game', variant: 'danger', onClick: () => { pauseMenu.hide(); window.close(); } },
  ],
});

// Keyboard shortcut
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (pauseMenu.isVisible()) pauseMenu.hide();
    else if (!mainMenu.isVisible()) pauseMenu.show();
  }
});

// ============================================================================
// 4. Settings Panel with Form
// ============================================================================

const settingsForm = createForm(customUI, 'settings', {
  fields: [
    {
      key: 'renderMode',
      label: 'Render Mode',
      type: 'select',
      defaultValue: 'dream',
      options: [
        { value: 'dream', label: 'Dream (3D)' },
        { value: 'symbols', label: 'Symbols' },
      ],
    },
    {
      key: 'quality',
      label: 'Quality',
      type: 'select',
      defaultValue: 'auto',
      options: [
        { value: 'auto', label: 'Auto' },
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' },
      ],
    },
    {
      key: 'masterVolume',
      label: 'Master Volume',
      type: 'range',
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.8,
    },
    {
      key: 'musicVolume',
      label: 'Music Volume',
      type: 'range',
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.7,
    },
    {
      key: 'ambientVolume',
      label: 'Ambient Volume',
      type: 'range',
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.6,
    },
    {
      key: 'sfxVolume',
      label: 'SFX Volume',
      type: 'range',
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.8,
    },
    {
      key: 'mouseSensitivity',
      label: 'Mouse Sensitivity',
      type: 'range',
      min: 0.0005,
      max: 0.005,
      step: 0.0001,
      defaultValue: 0.002,
    },
    {
      key: 'invertY',
      label: 'Invert Y Axis',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      key: 'reducedMotion',
      label: 'Reduced Motion',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      key: 'highContrast',
      label: 'High Contrast',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      key: 'language',
      label: 'Language',
      type: 'select',
      defaultValue: 'en',
      options: [
        { value: 'en', label: 'English' },
        { value: 'ru', label: 'Русский' },
      ],
    },
  ],
  layout: 'vertical',
  onSubmit: (data) => {
    console.log('Settings saved:', data);
    applySettings(data);
    settingsPanel.hide();
    customUI.showNotification({ message: 'Settings saved!', type: 'success', duration: 3000 });
  },
  onReset: () => {
    console.log('Settings reset');
  },
});

const settingsPanel = createPanel(customUI, 'settings', {
  title: 'Settings',
  content: settingsForm.getElement(),
  position: 'center',
  width: '500px',
  closable: true,
  onClose: () => settingsForm.reset(),
});

function applySettings(data: Record<string, any>): void {
  // Apply to game
  if (data.reducedMotion !== undefined) customUI.setReducedMotion(data.reducedMotion);
  if (data.highContrast !== undefined) customUI.setHighContrast(data.highContrast);
  if (data.language !== undefined) customUI.setLanguage(data.language);
  // ... apply other settings
  
  // Save to localStorage
  localStorage.setItem('dreamscape_settings', JSON.stringify(data));
}

// Load saved settings
const savedSettings = localStorage.getItem('dreamscape_settings');
if (savedSettings) {
  try {
    settingsForm.setData(JSON.parse(savedSettings));
  } catch {}
}

// ============================================================================
// 5. Journal with Tabs
// ============================================================================

const journalTabs = createTabs(customUI, 'journal', {
  tabs: [
    { 
      id: 'symbols', 
      label: 'Symbols', 
      icon: '◇',
      content: createJournalContent('symbols')
    },
    { 
      id: 'phrases', 
      label: 'Phrases', 
      icon: '"',
      content: createJournalContent('phrases')
    },
    { 
      id: 'patterns', 
      label: 'Patterns', 
      icon: '⟳',
      content: createJournalContent('patterns')
    },
    { 
      id: 'hints', 
      label: 'Hints', 
      icon: '💡',
      content: createJournalContent('hints')
    },
    { 
      id: 'observations', 
      label: 'Observations', 
      icon: '👁',
      content: createJournalContent('observations')
    },
  ],
  defaultTab: 'symbols',
  variant: 'line',
  onChange: (tabId) => console.log('Journal tab:', tabId),
});

const journalPanel = createPanel(customUI, 'journal', {
  title: 'Journal',
  content: journalTabs.getElement(),
  position: 'center',
  width: '600px',
  height: '70vh',
  closable: true,
});

function createJournalContent(type: string): HTMLElement {
  const container = document.createElement('div');
  container.style.cssText = 'display: flex; flex-direction: column; gap: 0.75rem; max-height: 50vh; overflow-y: auto;';
  
  const items = getJournalItems(type);
  
  if (items.length === 0) {
    container.innerHTML = '<div style="color: #6b7a8a; text-align: center; padding: 3rem;">No entries yet</div>';
    return container;
  }
  
  items.forEach(item => {
    const entry = document.createElement('div');
    entry.style.cssText = 'padding: 1rem; background: rgba(139,164,184,0.1); border: 1px solid #2d3340; border-radius: 4px; transition: all 0.2s;';
    entry.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
        <span style="font-size: 0.7rem; color: #8ba4b8; text-transform: uppercase; letter-spacing: 0.05em;">${item.category}</span>
        <span style="font-size: 0.7rem; color: #4a5a6a; font-family: monospace;">${item.date}</span>
      </div>
      <div style="color: #a8b8c3; font-size: 0.875rem;">${item.content}</div>
    `;
    entry.addEventListener('mouseenter', () => entry.style.borderColor = '#4a5a6a');
    entry.addEventListener('mouseleave', () => entry.style.borderColor = '#2d3340');
    container.appendChild(entry);
  });
  
  return container;
}

function getJournalItems(type: string) {
  // Mock data
  const mockData: Record<string, Array<{category: string, content: string, date: string}>> = {
    symbols: [
      { category: 'GLYPH', content: 'The Spiral - Found in Zone 1. Resonates with dream energy.', date: 'Day 3' },
      { category: 'RUNE', content: 'The Eye - Reveals hidden paths when activated.', date: 'Day 5' },
      { category: 'SIGIL', content: 'The Bridge - Connects distant realms.', date: 'Day 7' },
    ],
    phrases: [
      { category: 'WHISPER', content: '"The path reveals itself to those who dream."', date: 'Day 2' },
      { category: 'ECHO', content: '"Symbols are keys, not locks."', date: 'Day 4' },
    ],
    patterns: [
      { category: 'OBSERVATION', content: 'Glyphs pulse in sync with ambient audio frequency.', date: 'Day 6' },
      { category: 'THEORY', content: 'Three aligned symbols create a bridge between zones.', date: 'Day 8' },
    ],
    hints: [
      { category: 'HINT', content: 'Listen to the wind - it carries fragments of forgotten phrases.', date: 'Day 3' },
      { category: 'HINT', content: 'The bridge appears only when all three symbols align.', date: 'Day 7' },
    ],
    observations: [
      { category: 'NOTE', content: 'Zone transitions feel different in Symbol mode.', date: 'Day 4' },
      { category: 'NOTE', content: 'Dream fragments reform into new patterns each cycle.', date: 'Day 9' },
    ],
  };
  return mockData[type] || [];
}

// ============================================================================
// 6. HUD - In-Game UI
// ============================================================================

// Create HUD elements using the UI manager's built-in methods
function setupHUD(): void {
  // Render mode indicator (top-left)
  // This would be updated by the game
  customUI.showPrompt({
    message: 'Dream Mode Active',
    position: 'top',
    autoHide: 3000,
  });
  
  // Interaction prompt (bottom center)
  // customUI.showPrompt({ message: 'Press E to interact', position: 'bottom' });
  
  // Hint system
  // customUI.showHint({ content: 'Symbols glow near puzzles', tier: 1 });
}

// ============================================================================
// 7. Transitions Between Zones
// ============================================================================

async function transitionToZone(transitionType: string): Promise<void> {
  await customUI.showTransition({ type: transitionType });
  // Game would load new zone here
  console.log('Zone transition complete');
}

// Usage
// await transitionToZone('door');
// await transitionToZone('bridge');
// await transitionToZone('rift');

// ============================================================================
// 8. Notifications for Game Events
// ============================================================================

function notifySymbolFound(symbolName: string): void {
  customUI.showNotification({
    message: `Symbol discovered: ${symbolName}`,
    type: 'success',
    duration: 4000,
    position: 'top-right',
  });
}

function notifyPuzzleSolved(puzzleName: string): void {
  customUI.showNotification({
    message: `Puzzle solved: ${puzzleName}`,
    type: 'success',
    duration: 5000,
    position: 'top-center',
  });
}

function notifyLowHealth(): void {
  customUI.showNotification({
    message: 'Dream essence critical!',
    type: 'error',
    duration: 0, // Persistent
    position: 'top-center',
    action: {
      label: 'Use Essence',
      onClick: () => console.log('Used essence'),
    },
  });
}

function notifyConnectionLost(): void {
  const id = customUI.showNotification({
    message: 'Connection to dream server lost. Reconnecting...',
    type: 'warning',
    duration: 0,
    position: 'top-center',
  });
  
  // Simulate reconnect
  setTimeout(() => {
    customUI.hideNotification(id);
    customUI.showNotification({
      message: 'Reconnected to dream server',
      type: 'success',
      duration: 3000,
    });
  }, 5000);
}

// ============================================================================
// 9. Event Handling
// ============================================================================

// Listen for theme changes
customUI.on('themechange', ({ theme }) => {
  console.log('Theme changed to:', theme);
  // Update game renderer
});

// Listen for settings changes
customUI.on('settingschange', ({ settings }) => {
  console.log('Settings changed:', settings);
  applySettings(settings);
});

// Listen for menu open/close
customUI.on('menuopen', ({ id }) => {
  console.log('Menu opened:', id);
  // Pause game
});

customUI.on('menuclose', ({ id }) => {
  console.log('Menu closed:', id);
  // Resume game if no other menus open
});

// ============================================================================
// 10. Cleanup
// ============================================================================

// Call on page unload or game shutdown
function shutdown(): void {
  customUI.destroy();
  // All components, event listeners, and DOM elements cleaned up
}

window.addEventListener('beforeunload', shutdown);

// Export for module usage
export { customUI as ui, mainMenu, pauseMenu, settingsPanel, journalPanel, settingsForm, journalTabs };