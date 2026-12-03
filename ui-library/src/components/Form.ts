/**
 * DREAMSCAPE UI Library - Form Component
 * Beautiful animated forms with validation
 */

import { UIManager } from './UIManager.js';
import * as dom from '../utils/dom.js';
import * as anim from '../utils/animations.js';
import type { FormConfig, FormAPI, FormFieldConfig, ComponentAPI } from '../types/index.js';

export function createForm(manager: UIManager, id: string, config: FormConfig): FormAPI {
  const { fields = [], onSubmit, onReset, layout = 'vertical' } = config;

  let destroyed = false;
  let visible = true;
  const fieldElements: Map<string, { wrapper: HTMLElement; input: HTMLElement; label: HTMLElement; help: HTMLElement }> = new Map();
  const fieldConfigs: Map<string, FormFieldConfig> = new Map();

  // Create form element
  const formEl = dom.createElement({
    tag: 'form',
    className: `ui-form ui-form--${layout}`,
    id: `ui-form-${id}`,
    attributes: { novalidate: '' },
  });

  function createField(fieldConfig: FormFieldConfig): void {
    const { key, label, type, placeholder, defaultValue, options, min, max, step, required, disabled, helpText, validate } = fieldConfig;

    fieldConfigs.set(key, fieldConfig);

    const wrapper = dom.createElement({
      tag: 'div',
      className: 'ui-field',
      parent: formEl,
    });

    const labelEl = dom.createElement({
      tag: 'label',
      className: 'ui-field__label',
      text: label + (required ? ' *' : ''),
      parent: wrapper,
    });

    const inputWrapper = dom.createElement({
      tag: 'div',
      className: 'ui-field__input-wrapper',
      parent: wrapper,
    });

    let input: HTMLElement = document.createElement('input');

    switch (type) {
      case 'select': {
        input = dom.createElement({
          tag: 'select',
          className: 'ui-field__input ui-field__select',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            name: key,
            placeholder,
            required: required ? '' : undefined,
            disabled: disabled ? '' : undefined,
          },
          parent: inputWrapper,
        }) as HTMLSelectElement;

        options?.forEach(opt => {
          const optionEl = document.createElement('option');
          optionEl.value = opt.value;
          optionEl.textContent = opt.label;
          (input as HTMLSelectElement).appendChild(optionEl);
        });

        if (defaultValue !== undefined) (input as HTMLSelectElement).value = String(defaultValue);
        break;
      }

      case 'checkbox': {
        const checkboxWrapper = dom.createElement({
          tag: 'label',
          className: 'ui-field__checkbox',
          parent: wrapper,
        });

        input = dom.createElement({
          tag: 'input',
          className: 'ui-field__checkbox-input',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            type: 'checkbox',
            name: key,
            checked: defaultValue ? '' : undefined,
            disabled: disabled ? '' : undefined,
          },
          parent: checkboxWrapper,
        });

        const box = dom.createElement({
          tag: 'span',
          className: 'ui-field__checkbox-box',
          parent: checkboxWrapper,
        });

        const labelText = dom.createElement({
          tag: 'span',
          className: 'ui-field__checkbox-label',
          text: label,
          parent: checkboxWrapper,
        });

        // Move label to wrapper for checkbox
        dom.removeElement(labelEl);
        wrapper.insertBefore(checkboxWrapper, wrapper.firstChild);
        break;
      }

      case 'radio': {
        const radioGroup = dom.createElement({
          tag: 'div',
          className: 'ui-field__radio-group',
          parent: wrapper,
        });

        options?.forEach((opt, optIndex) => {
          const radioWrapper = dom.createElement({
            tag: 'label',
            className: 'ui-field__radio',
            parent: radioGroup,
          });

          const radioInput = dom.createElement({
            tag: 'input',
            className: 'ui-field__radio-input',
            id: `ui-form-${id}-field-${key}-${optIndex}`,
            attributes: {
              type: 'radio',
              name: key,
              value: opt.value,
              checked: defaultValue === opt.value ? '' : undefined,
              disabled: disabled ? '' : undefined,
            },
            parent: radioWrapper,
          });

          const box = dom.createElement({
            tag: 'span',
            className: 'ui-field__radio-box',
            parent: radioWrapper,
          });

          dom.createElement({
            tag: 'span',
            className: 'ui-field__radio-label',
            text: opt.label,
            parent: radioWrapper,
          });

          if (optIndex === 0) input = radioInput;
        });
        break;
      }

      case 'range': {
        input = dom.createElement({
          tag: 'input',
          className: 'ui-field__input ui-field__range',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            type: 'range',
            name: key,
            min: String(min ?? 0),
            max: String(max ?? 1),
            step: String(step ?? 0.01),
            value: String(defaultValue ?? min ?? 0),
            disabled: disabled ? '' : undefined,
          },
          parent: inputWrapper,
        });

        // Add value display
        const valueDisplay = dom.createElement({
          tag: 'output',
          className: 'ui-field__range-value',
          text: String(defaultValue ?? min ?? 0),
          parent: inputWrapper,
          style: { marginLeft: '1rem', minWidth: '40px', textAlign: 'right' },
        });

        input.addEventListener('input', () => {
          valueDisplay.textContent = (input as HTMLInputElement).value;
        });
        break;
      }

      case 'textarea': {
        input = dom.createElement({
          tag: 'textarea',
          className: 'ui-field__input',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            name: key,
            placeholder,
            required: required ? '' : undefined,
            disabled: disabled ? '' : undefined,
            rows: '4',
          },
          parent: inputWrapper,
        });

        if (defaultValue !== undefined) (input as HTMLTextAreaElement).value = String(defaultValue);
        break;
      }

      case 'color': {
        input = dom.createElement({
          tag: 'input',
          className: 'ui-field__input',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            type: 'color',
            name: key,
            value: defaultValue ?? '#8ba4b8',
            disabled: disabled ? '' : undefined,
          },
          parent: inputWrapper,
          style: { width: '60px', height: '40px', padding: 0, border: 'none', borderRadius: '4px', cursor: 'pointer' },
        });
        break;
      }

      default: { // text, number, email, password, etc.
        input = dom.createElement({
          tag: 'input',
          className: 'ui-field__input',
          id: `ui-form-${id}-field-${key}`,
          attributes: {
            type: type === 'number' ? 'number' : 'text',
            name: key,
            placeholder,
            required: required ? '' : undefined,
            disabled: disabled ? '' : undefined,
            min: type === 'number' && min !== undefined ? String(min) : undefined,
            max: type === 'number' && max !== undefined ? String(max) : undefined,
            step: type === 'number' && step !== undefined ? String(step) : undefined,
          },
          parent: inputWrapper,
        });

        if (defaultValue !== undefined) (input as HTMLInputElement).value = String(defaultValue);
      }
    }

    // Help text
    const helpEl = dom.createElement({
      tag: 'div',
      className: 'ui-field__help',
      text: helpText || '',
      parent: wrapper,
      style: { display: helpText ? 'block' : 'none' },
    });

    // Validation
    if (validate || required) {
      input.addEventListener('blur', () => validateField(key));
      input.addEventListener('input', () => {
        if (wrapper.classList.contains('ui-field--error')) {
          validateField(key);
        }
      });
    }

    fieldElements.set(key, { wrapper, input, label: labelEl, help: helpEl });
  }

  function validateField(key: string): boolean {
    const field = fieldElements.get(key);
    const config = fieldConfigs.get(key);
    if (!field || !config) return true;

    const { input, wrapper, help } = field;
    const { validate, required, type } = config;
    const value = getFieldValue(key);

    let error: string | null = null;

    if (required && (value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0))) {
      error = 'This field is required';
    } else if (validate) {
      error = validate(value);
    }

    if (error) {
      wrapper.classList.add('ui-field--error');
      input.classList.add('ui-field__input--error');
      help.textContent = error;
      help.className = 'ui-field__help ui-field__help--error';
      help.style.display = 'block';
      return false;
    } else {
      wrapper.classList.remove('ui-field--error');
      input.classList.remove('ui-field__input--error');
      help.textContent = config.helpText || '';
      help.className = 'ui-field__help';
      help.style.display = config.helpText ? 'block' : 'none';
      return true;
    }
  }

  function getFieldValue(key: string): any {
    const field = fieldElements.get(key);
    const config = fieldConfigs.get(key);
    if (!field || !config) return undefined;

    const { input } = field;
    const { type } = config;

    if (type === 'checkbox') {
      return (input as HTMLInputElement).checked;
    }
    if (type === 'radio') {
      const checked = formEl.querySelector(`input[name="${key}"]:checked`) as HTMLInputElement;
      return checked?.value;
    }
    if (type === 'number' || type === 'range') {
      const val = parseFloat((input as HTMLInputElement).value);
      return isNaN(val) ? (config.defaultValue ?? 0) : val;
    }
    if (type === 'select') {
      return (input as HTMLSelectElement).value;
    }
    return (input as HTMLInputElement).value;
  }

  function setFieldValue(key: string, value: any): void {
    const field = fieldElements.get(key);
    const config = fieldConfigs.get(key);
    if (!field || !config) return;

    const { input } = field;
    const { type } = config;

    if (type === 'checkbox') {
      (input as HTMLInputElement).checked = Boolean(value);
    } else if (type === 'radio') {
      const radio = formEl.querySelector(`input[name="${key}"][value="${value}"]`) as HTMLInputElement;
      if (radio) radio.checked = true;
    } else if (type === 'select') {
      (input as HTMLSelectElement).value = String(value);
    } else {
      (input as HTMLInputElement).value = String(value);
    }
  }

  // Create all fields
  fields.forEach(createField);

  // Submit button
  const submitWrapper = dom.createElement({
    tag: 'div',
    className: 'ui-form__actions',
    parent: formEl,
    style: { marginTop: '1.5rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' },
  });

  const submitBtn = dom.createElement({
    tag: 'button',
    className: 'ui-btn ui-btn--primary',
    attributes: { type: 'submit' },
    text: 'Submit',
    parent: submitWrapper,
  });

  const resetBtn = dom.createElement({
    tag: 'button',
    className: 'ui-btn ui-btn--secondary',
    attributes: { type: 'button' },
    text: 'Reset',
    parent: submitWrapper,
  });

  resetBtn.addEventListener('click', () => {
    api.reset();
    onReset?.();
  });

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    if (api.validate()) {
      const data = api.getData();
      onSubmit?.(data);
    }
  });

  const api: FormAPI & ComponentAPI = {
    show(): void {
      if (visible || destroyed) return;
      visible = true;
      formEl.style.display = 'block';
      anim.fromTo(formEl, { opacity: 0 }, { opacity: 1 }, { duration: 200, easing: anim.Easing.dreamOut });
    },

    hide(): void {
      if (!visible || destroyed) return;
      visible = false;
      anim.to(formEl, { opacity: 0 }, { duration: 200, easing: anim.Easing.dreamIn }).promise.then(() => {
        if (!visible) formEl.style.display = 'none';
      });
    },

    toggle(): void {
      if (visible) api.hide();
      else api.show();
    },

    isVisible(): boolean {
      return visible;
    },

    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      dom.removeElement(formEl);
      fieldElements.clear();
      fieldConfigs.clear();
    },

    getData(): Record<string, any> {
      const data: Record<string, any> = {};
      for (const key of fieldElements.keys()) {
        data[key] = getFieldValue(key);
      }
      return data;
    },

    setData(data: Record<string, any>): void {
      for (const [key, value] of Object.entries(data)) {
        setFieldValue(key, value);
      }
    },

    reset(): void {
      for (const [key, config] of fieldConfigs.entries()) {
        setFieldValue(key, config.defaultValue);
      }
      // Clear validation states
      for (const [key, field] of fieldElements.entries()) {
        const config = fieldConfigs.get(key);
        field.wrapper.classList.remove('ui-field--error');
        field.input.classList.remove('ui-field__input--error');
        field.help.textContent = config?.helpText || '';
        field.help.className = 'ui-field__help';
        field.help.style.display = config?.helpText ? 'block' : 'none';
      }
    },

    validate(): boolean {
      let valid = true;
      for (const key of fieldElements.keys()) {
        if (!validateField(key)) valid = false;
      }
      return valid;
    },

    updateField(key: string, updates: Partial<FormFieldConfig>): void {
      const config = fieldConfigs.get(key);
      const field = fieldElements.get(key);
      if (!config || !field) return;

      Object.assign(config, updates);

      if (updates.label) field.label.textContent = updates.label + (config.required ? ' *' : '');
      if (updates.placeholder) (field.input as HTMLInputElement).placeholder = updates.placeholder;
      if (updates.required !== undefined) {
        (field.input as HTMLInputElement).required = updates.required;
        field.label.textContent = config.label + (updates.required ? ' *' : '');
      }
      if (updates.disabled !== undefined) {
        (field.input as HTMLInputElement).disabled = updates.disabled;
      }
      if (updates.helpText !== undefined) {
        field.help.textContent = updates.helpText || '';
        field.help.style.display = updates.helpText ? 'block' : 'none';
      }
    },

    getFieldValue(key: string): any {
      return getFieldValue(key);
    },

    setFieldValue(key: string, value: any): void {
      setFieldValue(key, value);
    },

    getElement(): HTMLElement {
      return formEl;
    },
  };

  return api;
}