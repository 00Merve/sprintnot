<script setup>
import { ref } from 'vue';
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../constants/taskOptions';
import { createTask } from '../Interfaces/taskModel';

const emit = defineEmits(['add-task']);

const title = ref('');
const note = ref('');
const category = ref(TASK_CATEGORIES[0]);
const priority = ref(TASK_PRIORITIES[1]);
const dueDate = ref('');
const errorMsg = ref('');

function handleSubmit() {
  if (!title.value.trim()) {
    errorMsg.value = 'Lütfen bir görev başlığı gir.';
    return;
  }

  errorMsg.value = '';
  const task = createTask({
    title: title.value,
    note: note.value,
    category: category.value,
    priority: priority.value,
    dueDate: dueDate.value,
  });

  emit('add-task', task);

  title.value = '';
  note.value = '';
  category.value = TASK_CATEGORIES[0];
  priority.value = TASK_PRIORITIES[1];
  dueDate.value = '';
}
</script>

<template>
  <form class="task-form" @submit.prevent="handleSubmit" novalidate>
    <h2>Yeni Görev Ekle</h2>

    <div class="field">
      <label for="task-title">Başlık *</label>
      <input
        id="task-title"
        v-model="title"
        type="text"
        placeholder="Örn: Sprint planlama notlarını toparla"
      />
    </div>

    <div class="field">
      <label for="task-note">Not (İsteğe bağlı)</label>
      <textarea
        id="task-note"
        v-model="note"
        rows="2"
        placeholder="Kısa detay veya hatırlatma ekle..."
      ></textarea>
    </div>

    <div class="row-3">
      <div class="field">
        <label for="task-category">Kategori</label>
        <select id="task-category" v-model="category">
          <option v-for="cat in TASK_CATEGORIES" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <div class="field">
        <label for="task-priority">Öncelik</label>
        <select id="task-priority" v-model="priority">
          <option v-for="prio in TASK_PRIORITIES" :key="prio" :value="prio">
            {{ prio }}
          </option>
        </select>
      </div>

      <div class="field">
        <label for="task-due-date">Son Tarih</label>
        <input id="task-due-date" v-model="dueDate" type="date" />
      </div>
    </div>

    <p v-if="errorMsg" class="error-text" role="alert">{{ errorMsg }}</p>

    <button type="submit" class="btn-primary">Görevi Ekle</button>
  </form>
</template>