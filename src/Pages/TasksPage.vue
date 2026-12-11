<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import TaskForm from '../Components/TaskForm.vue';
import FilterBar from '../Components/FilterBar.vue';
import TaskList from '../Components/TaskList.vue';
import { loadTasksFromStorage, saveTasksToStorage } from '../Interfaces/taskModel';

const THEME_KEY = 'sprintnot_theme_v1';
const NAME_KEY = 'sprintnot_user_name_v1';

const tasks = ref([]);
const isLoaded = ref(false);

const statusFilter = ref('all');
const categoryFilter = ref('all');
const searchQuery = ref('');

const isDark = ref(false);
const userName = ref('');
const isEditingName = ref(false);
const nameInput = ref('');

onMounted(() => {
  tasks.value = loadTasksFromStorage();

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === 'dark') {
    isDark.value = true;
  } else if (!savedTheme && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    isDark.value = true;
  }

  const savedName = localStorage.getItem(NAME_KEY) || '';
  userName.value = savedName;
  nameInput.value = savedName;

  isLoaded.value = true;
});

watch(
  tasks,
  (updatedTasks) => {
    if (isLoaded.value) {
      saveTasksToStorage(updatedTasks);
    }
  },
  { deep: true }
);

watch(isDark, (dark) => {
  document.documentElement.classList.toggle('dark', dark);
  localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
});

function getLocalTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function startNameEdit() {
  nameInput.value = userName.value;
  isEditingName.value = true;
}

function saveUserName() {
  const cleaned = nameInput.value.trim();
  userName.value = cleaned;
  if (cleaned) {
    localStorage.setItem(NAME_KEY, cleaned);
  } else {
    localStorage.removeItem(NAME_KEY);
  }
  isEditingName.value = false;
}

function handleAddTask(newTask) {
  tasks.value = [newTask, ...tasks.value];
}

function handleToggleTask(taskId) {
  tasks.value = tasks.value.map((task) =>
    task.id === taskId
      ? {
          ...task,
          completed: !task.completed,
          updatedAt: new Date().toISOString(),
        }
      : task
  );
}

function handleUpdateTask(updatedTask) {
  tasks.value = tasks.value.map((task) =>
    task.id === updatedTask.id ? updatedTask : task
  );
}

function handleDeleteTask(taskId) {
  tasks.value = tasks.value.filter((task) => task.id !== taskId);
}

function clearFilters() {
  statusFilter.value = 'all';
  categoryFilter.value = 'all';
  searchQuery.value = '';
}

const counts = computed(() => {
  const total = tasks.value.length;
  const completed = tasks.value.filter((t) => t.completed).length;
  const active = total - completed;
  return { total, active, completed };
});

const dueSummary = computed(() => {
  const today = getLocalTodayIso();
  let overdue = 0;
  let dueToday = 0;

  for (const task of tasks.value) {
    if (task.completed || !task.dueDate) continue;
    if (task.dueDate < today) {
      overdue += 1;
    } else if (task.dueDate === today) {
      dueToday += 1;
    }
  }

  return { overdue, dueToday };
});

const filteredTasks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  return tasks.value.filter((task) => {
    if (statusFilter.value === 'active' && task.completed) return false;
    if (statusFilter.value === 'completed' && !task.completed) return false;
    if (categoryFilter.value !== 'all' && task.category !== categoryFilter.value) {
      return false;
    }

    if (query) {
      const inTitle = task.title.toLowerCase().includes(query);
      const inNote = (task.note || '').toLowerCase().includes(query);
      if (!inTitle && !inNote) return false;
    }

    return true;
  });
});
</script>

<template>
  <main class="sprintnot-page">
    <header class="page-header">
      <div class="header-top">
        <div>
          <h1>{{ userName ? `${userName} — SprintNot` : 'SprintNot' }}</h1>

          <div v-if="!isEditingName" style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
            <p class="subtitle">
              {{ userName ? 'Kişisel görev ve sprint not defteri' : 'Görev, not ve sprint takip panosu' }}
            </p>
            <button
              type="button"
              class="btn-ghost"
              style="padding: 0.2rem 0.6rem; font-size: 0.78rem;"
              @click="startNameEdit"
            >
              {{ userName ? 'İsmi Değiştir' : '+ İsim Ekle' }}
            </button>
          </div>

          <form
            v-else
            @submit.prevent="saveUserName"
            style="display: flex; align-items: center; gap: 0.45rem; margin-top: 0.4rem; max-width: 340px;"
          >
            <input
              v-model="nameInput"
              type="text"
              placeholder="Adını yaz..."
              style="padding: 0.35rem 0.6rem; font-size: 0.85rem;"
            />
            <button
              type="submit"
              class="btn-primary"
              style="padding: 0.35rem 0.75rem; font-size: 0.82rem; white-space: nowrap;"
            >
              Kaydet
            </button>
          </form>
        </div>

        <div class="header-actions">
          <button
            type="button"
            class="btn-ghost"
            @click="isDark = !isDark"
            :aria-pressed="isDark"
          >
            {{ isDark ? 'Açık Mod' : 'Karanlık Mod' }}
          </button>
        </div>
      </div>

    <div class="due-summary-bar" aria-label="Tarih özet sayacı">
        <span class="sticker-badge sticker-overdue">
          🔥 Gecikmiş: <strong>{{ dueSummary.overdue }}</strong>
        </span>
        <span class="sticker-badge sticker-today">
          ⚡ Bugün biten: <strong>{{ dueSummary.dueToday }}</strong>
        </span>
        <span class="sticker-badge sticker-active">
          📌 Aktif: <strong>{{ counts.active }}</strong>
        </span>
      </div>
    </header>

    <TaskForm @add-task="handleAddTask" />

    <FilterBar
      v-model:status-filter="statusFilter"
      v-model:category-filter="categoryFilter"
      v-model:search-query="searchQuery"
      :counts="counts"
    />

    <TaskList
      :tasks="filteredTasks"
      :total-count="counts.total"
      @toggle-task="handleToggleTask"
      @update-task="handleUpdateTask"
      @delete-task="handleDeleteTask"
      @clear-filters="clearFilters"
    />
  </main>
</template>