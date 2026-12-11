<script setup>
import { TASK_CATEGORIES, STATUS_FILTERS } from '../constants/taskOptions';

defineProps({
  statusFilter: {
    type: String,
    required: true,
  },
  categoryFilter: {
    type: String,
    required: true,
  },
  searchQuery: {
    type: String,
    required: true,
  },
  counts: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits([
  'update:statusFilter',
  'update:categoryFilter',
  'update:searchQuery',
]);
</script>

<template>
  <section class="filter-bar" aria-label="Görev filtreleri">
    <div class="status-group">
      <button
        v-for="item in STATUS_FILTERS"
        :key="item.value"
        type="button"
        class="filter-btn"
        :class="{ active: statusFilter === item.value }"
        @click="emit('update:statusFilter', item.value)"
      >
        {{ item.label }}
        <span v-if="item.value === 'all'">({{ counts.total }})</span>
        <span v-else-if="item.value === 'active'">({{ counts.active }})</span>
        <span v-else-if="item.value === 'completed'">({{ counts.completed }})</span>
      </button>
    </div>

    <div class="controls-row">
      <div class="field">
        <label for="filter-category">Kategori</label>
        <select
          id="filter-category"
          :value="categoryFilter"
          @change="emit('update:categoryFilter', $event.target.value)"
        >
          <option value="all">Tüm Kategoriler</option>
          <option v-for="cat in TASK_CATEGORIES" :key="cat" :value="cat">
            {{ cat }}
          </option>
        </select>
      </div>

      <div class="field search-field">
        <label for="filter-search">Ara</label>
        <input
          id="filter-search"
          type="search"
          :value="searchQuery"
          placeholder="Başlık veya notlarda ara..."
          @input="emit('update:searchQuery', $event.target.value)"
        />
      </div>
    </div>
  </section>
</template>