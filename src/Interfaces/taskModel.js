const STORAGE_KEY = 'sprintnot_tasks_v1';

export function createTask({ title, note = '', category, priority, dueDate = '' }) {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: title.trim(),
    note: note.trim(),
    category,
    priority,
    dueDate: dueDate || '',
    completed: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      dueDate: typeof item.dueDate === 'string' ? item.dueDate : '',
    }));
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Depolama kotası aşılırsa uygulamayı durdurma
  }
}