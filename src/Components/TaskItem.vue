<script setup>
import { computed, ref } from 'vue';
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../constants/taskOptions';

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['toggle-task', 'update-task', 'delete-task']);

const isEditing = ref(false);
const editTitle = ref('');
const editNote = ref('');
const editCategory = ref(TASK_CATEGORIES[0]);
const editPriority = ref(TASK_PRIORITIES[1]);
const editDueDate = ref('');
const editError = ref('');

function getLocalTodayIso() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const dueStatus = computed(() => {
  if (!props.task.dueDate || props.task.completed) return null;
  const today = getLocalTodayIso();
  if (props.task.dueDate < today) {
    return { type: 'overdue', label: 'Gecikti' };
  }
  if (props.task.dueDate === today) {
    return { type: 'today', label: 'Bugün' };
  }
  return { type: 'upcoming', label: props.task.dueDate };
});

const priorityClass = computed(() => {
  const normalized = (props.task.priority || '').toLowerCase();
  if (normalized.includes('yüksek') || normalized.includes('high')) return 'prio-high';
  if (normalized.includes('düşük') || normalized.includes('low')) return 'prio-low';
  return 'prio-medium';
});

function startEdit() {
  editTitle.value = props.task.title;
  editNote.value = props.task.note || '';
  editCategory.value = props.task.category;
  editPriority.value = props.task.priority;
  editDueDate.value = props.task.dueDate || '';
  editError.value = '';
  isEditing.value = true;
}

function cancelEdit() {
  isEditing.value = false;
  editError.value = '';
}

function saveEdit() {
  if (!editTitle.value.trim()) {
    editError.value = 'Görev başlığı boş bırakılamaz.';
    return;
  }

  emit('update-task', {
    ...props.task,
    title: editTitle.value.trim(),
    note: editNote.value.trim(),
    category: editCategory.value,
    priority: editPriority.value,
    dueDate: editDueDate.value || '',
    updatedAt: new Date().toISOString(),
  });

  isEditing.value = false;
  editError.value = '';
}
</script>

<template>
  <article
    class="task-item"
    :class="{
      completed: task.completed,
      overdue: dueStatus?.type === 'overdue',
    }"
  >
    <template v-if="!isEditing">
      <div class="task-main">
        <label class="checkbox-label">
          <input
            type="checkbox"
            :checked="task.completed"
            @change="emit('toggle-task', task.id)"
          />
          <span class="task-title">{{ task.title }}</span>
        </label>

        <p v-if="task.note" class="task-note">{{ task.note }}</p>
<div class="task-meta">
          <span class="sticker-badge sticker-category">{{ task.category }}</span>
          <span class="sticker-badge sticker-prio" :class="priorityClass">{{ task.priority }}</span>
          <span
            v-if="task.dueDate"
            class="sticker-badge sticker-due"
            :class="dueStatus ? `due-${dueStatus.type}` : 'due-done'"
          >
            {{ dueStatus ? dueStatus.label : `📅 ${task.dueDate}` }}
          </span>
        </div>
      </div>

      <div class="task-actions">
        <button type="button" class="btn-secondary" @click="startEdit">Düzenle</button>
        <button type="button" class="btn-danger" @click="emit('delete-task', task.id)">Sil</button>
      </div>
    </template>

    <template v-else>
      <div class="edit-box">
        <input v-model="editTitle" type="text" placeholder="Görev başlığı" />
        <textarea v-model="editNote" rows="2" placeholder="Not"></textarea>
        <div class="row-3">
          <select v-model="editCategory">
            <option v-for="cat in TASK_CATEGORIES" :key="cat" :value="cat">
              {{ cat }}
            </option>
          </select>
          <select v-model="editPriority">
            <option v-for="prio in TASK_PRIORITIES" :key="prio" :value="prio">
              {{ prio }}
            </option>
          </select>
          <input v-model="editDueDate" type="date" />
        </div>
        <p v-if="editError" class="error-text">{{ editError }}</p>
        <div class="task-actions">
          <button type="button" class="btn-primary" @click="saveEdit">Kaydet</button>
          <button type="button" class="btn-secondary" @click="cancelEdit">İptal</button>
        </div>
      </div>
    </template>
  </article>
</template>