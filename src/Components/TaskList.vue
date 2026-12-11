<script setup>
import TaskItem from './TaskItem.vue';

defineProps({
  tasks: {
    type: Array,
    required: true,
  },
  totalCount: {
    type: Number,
    required: true,
  },
});

const emit = defineEmits(['toggle-task', 'update-task', 'delete-task', 'clear-filters']);
</script>

<template>
  <section class="task-list-section" aria-label="Görev listesi">
    <div class="list-header">
      <h2>Görevler</h2>
      <span class="list-count">{{ tasks.length }} gösteriliyor</span>
    </div>

    <div v-if="tasks.length > 0" class="task-list">
      <TaskItem
        v-for="task in tasks"
        :key="task.id"
        :task="task"
        @toggle-task="emit('toggle-task', $event)"
        @update-task="emit('update-task', $event)"
        @delete-task="emit('delete-task', $event)"
      />
    </div>

    <div v-else class="empty-state">
      <template v-if="totalCount === 0">
        <p>Henüz eklenmiş bir görev yok.</p>
        <p class="empty-hint">Yukarıdaki formdan ilk görevini ekleyerek başlayabilirsin.</p>
      </template>
      <template v-else>
        <p>Seçili filtre veya arama kriterine uygun görev bulunamadı.</p>
        <button type="button" class="btn-secondary" @click="emit('clear-filters')">
          Filtreleri Temizle
        </button>
      </template>
    </div>
  </section>
</template>