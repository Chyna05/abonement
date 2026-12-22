const KEY = 'abonement-settings'

export const DEFAULTS = {
  studio: '',
  defaultTotal: 8,
  template:
    'Здравствуйте, {name}! У вас осталось занятий: {left}. Продлим абонемент?',
  templateExpired:
    'Здравствуйте, {name}! Ваш абонемент закончился. Хотите продлить?',
}

export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveSettings(s) {
  localStorage.setItem(KEY, JSON.stringify(s))
}