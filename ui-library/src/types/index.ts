/**
 * DREAMSCAPE UI Library - Type Definitions
 * Standalone beautiful interface components with animations
 */

export type Language = 'en' | 'ru';

export type Theme = 'dark' | 'light';

export interface UIConfig {
  /** Root container element (defaults to document.body) */
  container?: HTMLElement;
  /** Initial language */
  language?: Language;
  /** Initial theme */
  theme?: Theme;
  /** Enable reduced motion for accessibility */
  reducedMotion?: boolean;
  /** Enable high contrast mode */
  highContrast?: boolean;
  /** Custom CSS variables for theming */
  customProperties?: Record<string, string>;
  /** Z-index base for all UI layers */
  zIndexBase?: number;
  /** Enable debug mode */
  debug?: boolean;
}

export interface TransitionConfig {
  /** Transition type identifier */
  type: string;
  /** Custom text to display */
  text?: string;
  /** Duration in milliseconds */
  duration?: number;
  /** Delay before showing text */
  textDelay?: number;
  /** Hold time before fading out */
  holdTime?: number;
  /** Custom background color */
  backgroundColor?: string;
  /** Custom text color */
  textColor?: string;
}

export interface PromptConfig {
  /** Message to display */
  message: string;
  /** Position: 'bottom' | 'center' | 'top' | 'custom' */
  position?: 'bottom' | 'center' | 'top' | 'custom';
  /** Custom position (when position is 'custom') */
  customPosition?: { x: number; y: number };
  /** Auto-hide delay in ms (0 = no auto-hide) */
  autoHide?: number;
  /** Show animation duration */
  showDuration?: number;
  /** Hide animation duration */
  hideDuration?: number;
}

export interface HintConfig {
  /** Hint content */
  content: string;
  /** Hint tier/level (affects styling) */
  tier?: number;
  /** Position */
  position?: 'bottom' | 'center' | 'top' | 'custom';
  /** Auto-hide delay in ms */
  autoHide?: number;
  /** Max width */
  maxWidth?: string;
}

export interface NotificationConfig {
  /** Notification message */
  message: string;
  /** Type: 'info' | 'success' | 'warning' | 'error' */
  type?: 'info' | 'success' | 'warning' | 'error';
  /** Duration in ms (0 = persistent) */
  duration?: number;
  /** Position */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  /** Action button */
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface ButtonConfig {
  /** Button text */
  text: string;
  /** Click handler */
  onClick?: () => void;
  /** Variant: 'primary' | 'secondary' | 'ghost' | 'danger' */
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Size: 'sm' | 'md' | 'lg' */
  size?: 'sm' | 'md' | 'lg';
  /** Disabled state */
  disabled?: boolean;
  /** Full width */
  fullWidth?: boolean;
  /** Icon (HTML string) */
  icon?: string;
  /** ARIA label */
  ariaLabel?: string;
}

export interface MenuConfig {
  /** Menu title */
  title: string;
  /** Subtitle */
  subtitle?: string;
  /** Menu buttons */
  buttons: ButtonConfig[];
  /** Show close button */
  closable?: boolean;
  /** Close handler */
  onClose?: () => void;
  /** Custom class */
  className?: string;
}

export interface PanelConfig {
  /** Panel title */
  title: string;
  /** Panel content (HTML string or element) */
  content: string | HTMLElement;
  /** Position */
  position?: 'center' | 'left' | 'right' | 'top' | 'bottom';
  /** Width */
  width?: string;
  /** Height */
  height?: string;
  /** Closable */
  closable?: boolean;
  /** Close handler */
  onClose?: () => void;
  /** Show backdrop */
  backdrop?: boolean;
  /** Backdrop blur */
  backdropBlur?: boolean;
}

export interface TabConfig {
  /** Tab ID */
  id: string;
  /** Tab label */
  label: string;
  /** Tab content */
  content: string | HTMLElement | (() => string | HTMLElement);
  /** Disabled state */
  disabled?: boolean;
  /** Icon */
  icon?: string;
}

export interface TabsConfig {
  /** Tabs array */
  tabs: TabConfig[];
  /** Default active tab */
  defaultTab?: string;
  /** Tab change handler */
  onChange?: (tabId: string) => void;
  /** Variant: 'line' | 'pills' | 'underline' */
  variant?: 'line' | 'pills' | 'underline';
}

export interface FormFieldConfig {
  /** Field key */
  key: string;
  /** Field label */
  label: string;
  /** Field type */
  type: 'text' | 'number' | 'range' | 'select' | 'checkbox' | 'radio' | 'textarea' | 'color';
  /** Placeholder */
  placeholder?: string;
  /** Default value */
  defaultValue?: any;
  /** Options for select/radio */
  options?: { value: string; label: string }[];
  /** Min/max for number/range */
  min?: number;
  /** Max for number/range */
  max?: number;
  /** Step for number/range */
  step?: number;
  /** Required field */
  required?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Help text */
  helpText?: string;
  /** Validation function */
  validate?: (value: any) => string | null;
}

export interface FormConfig {
  /** Form fields */
  fields: FormFieldConfig[];
  /** Submit handler */
  onSubmit?: (data: Record<string, any>) => void | Promise<void>;
  /** Reset handler */
  onReset?: () => void;
  /** Layout: 'vertical' | 'horizontal' */
  layout?: 'vertical' | 'horizontal';
}

export interface LoadingConfig {
  /** Loading title */
  title?: string;
  /** Loading text */
  text?: string;
  /** Progress (0-100) */
  progress?: number;
  /** Show progress bar */
  showProgress?: boolean;
  /** Indeterminate mode */
  indeterminate?: boolean;
}

export interface UIEvents {
  /** Language changed */
  languagechange: { language: Language };
  /** Theme changed */
  themechange: { theme: Theme };
  /** Transition started */
  transitionstart: { type: string };
  /** Transition ended */
  transitionend: { type: string };
  /** Prompt shown */
  promptshow: { config: PromptConfig };
  /** Prompt hidden */
  prompthide: void;
  /** Hint shown */
  hintshow: { config: HintConfig };
  /** Hint hidden */
  hinthide: void;
  /** Notification shown */
  notificationshow: { config: NotificationConfig };
  /** Notification hidden */
  notificationhide: { id: string };
  /** Menu opened */
  menuopen: { id: string };
  /** Menu closed */
  menuclose: { id: string };
  /** Panel opened */
  panelopen: { id: string };
  /** Panel closed */
  panelclose: { id: string };
  /** Tab changed */
  tabchange: { tabId: string };
  /** Form submitted */
  formsubmit: { data: Record<string, any> };
  /** Form changed */
  formchange: { key: string; value: any };
  /** Settings changed */
  settingschange: { settings: Record<string, any> };
}

export type UIEventType = keyof UIEvents;

export type UIEventData<T extends UIEventType> = UIEvents[T];

export interface UIEventListener<T extends UIEventType> {
  (data: UIEventData<T>): void;
}

export interface UICleanup {
  (): void;
}

export interface ComponentAPI {
  /** Show component */
  show(): void;
  /** Hide component */
  hide(): void;
  /** Toggle visibility */
  toggle(): void;
  /** Check if visible */
  isVisible(): boolean;
  /** Destroy component */
  destroy(): void;
}

export interface UIManagerAPI extends ComponentAPI {
  /** Get configuration */
  getConfig(): UIConfig;
  /** Update configuration */
  setConfig(config: Partial<UIConfig>): void;
  /** Set language */
  setLanguage(lang: Language): void;
  /** Get current language */
  getLanguage(): Language;
  /** Set theme */
  setTheme(theme: Theme): void;
  /** Get current theme */
  getTheme(): Theme;
  /** Set reduced motion */
  setReducedMotion(enabled: boolean): void;
  /** Get reduced motion state */
  getReducedMotion(): boolean;
  /** Set high contrast */
  setHighContrast(enabled: boolean): void;
  /** Get high contrast state */
  getHighContrast(): boolean;
  /** Show transition */
  showTransition(config: TransitionConfig): Promise<void>;
  /** Show prompt */
  showPrompt(config: PromptConfig): void;
  /** Hide prompt */
  hidePrompt(): void;
  /** Show hint */
  showHint(config: HintConfig): void;
  /** Hide hint */
  hideHint(): void;
  /** Show notification */
  showNotification(config: NotificationConfig): string;
  /** Hide notification */
  hideNotification(id: string): void;
  /** Create menu */
  createMenu(id: string, config: MenuConfig): MenuAPI;
  /** Get menu */
  getMenu(id: string): MenuAPI | null;
  /** Remove menu */
  removeMenu(id: string): void;
  /** Create panel */
  createPanel(id: string, config: PanelConfig): PanelAPI;
  /** Get panel */
  getPanel(id: string): PanelAPI | null;
  /** Remove panel */
  removePanel(id: string): void;
  /** Create tabs */
  createTabs(id: string, config: TabsConfig): TabsAPI;
  /** Get tabs */
  getTabs(id: string): TabsAPI | null;
  /** Remove tabs */
  removeTabs(id: string): void;
  /** Create form */
  createForm(id: string, config: FormConfig): FormAPI;
  /** Get form */
  getForm(id: string): FormAPI | null;
  /** Remove form */
  removeForm(id: string): void;
  /** Show loading */
  showLoading(config?: LoadingConfig): void;
  /** Update loading progress */
  updateLoading(progress: number, text?: string): void;
  /** Hide loading */
  hideLoading(): void;
  /** Register event listener */
  on<T extends UIEventType>(type: T, listener: UIEventListener<T>): UICleanup;
  /** Emit event */
  emit<T extends UIEventType>(type: T, data: UIEventData<T>): void;
  /** Destroy everything */
  destroy(): void;
}

export interface MenuAPI extends ComponentAPI {
  /** Update menu config */
  update(config: Partial<MenuConfig>): void;
  /** Add button */
  addButton(button: ButtonConfig): void;
  /** Remove button */
  removeButton(index: number): void;
}

export interface PanelAPI extends ComponentAPI {
  /** Update panel config */
  update(config: Partial<PanelConfig>): void;
  /** Set content */
  setContent(content: string | HTMLElement): void;
}

export interface TabsAPI extends ComponentAPI {
  /** Activate tab */
  activateTab(tabId: string): void;
  /** Get active tab */
  getActiveTab(): string | null;
  /** Add tab */
  addTab(tab: TabConfig): void;
  /** Remove tab */
  removeTab(tabId: string): void;
  /** Update tab */
  updateTab(tabId: string, updates: Partial<TabConfig>): void;
  /** Get root element */
  getElement(): HTMLElement;
}

export interface FormAPI extends ComponentAPI {
  /** Get form data */
  getData(): Record<string, any>;
  /** Set form data */
  setData(data: Record<string, any>): void;
  /** Reset form */
  reset(): void;
  /** Validate form */
  validate(): boolean;
  /** Update field */
  updateField(key: string, updates: Partial<FormFieldConfig>): void;
  /** Get field value */
  getFieldValue(key: string): any;
  /** Set field value */
  setFieldValue(key: string, value: any): void;
  /** Get root element */
  getElement(): HTMLElement;
}