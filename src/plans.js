const KEY = 'abonement-plans'

export function loadPlans() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function savePlans(plans) {
  localStorage.setItem(KEY, JSON.stringify(plans))
}