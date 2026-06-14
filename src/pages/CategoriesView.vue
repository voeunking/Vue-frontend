<template>
  <div class="page-grid">
    <section class="card form-card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Categories</p>
          <h3>{{ editingId ? 'Edit category' : 'Create category' }}</h3>
        </div>
        <button v-if="editingId" class="ghost-button" type="button" @click="resetForm">Cancel edit</button>
      </div>

      <form class="form" @submit.prevent="saveCategory">
        <label>
          <span>Name</span>
          <input v-model.trim="form.name" type="text" placeholder="Electronics" required />
        </label>

        <label>
          <span>Description</span>
          <textarea v-model.trim="form.dec" rows="4" placeholder="Category description"></textarea>
        </label>

        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving">
            {{ saving ? 'Saving...' : editingId ? 'Update category' : 'Create category' }}
          </button>
          <button class="secondary-button" type="button" @click="loadCategories" :disabled="loading">
            Refresh
          </button>
        </div>
      </form>

      <p v-if="message" class="success-message">{{ message }}</p>
      <p v-if="error" class="error-message">{{ error }}</p>
    </section>

    <section class="card list-card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Library</p>
          <h3>Saved categories</h3>
        </div>
        <span class="count-pill">{{ categories.length }} items</span>
      </div>

      <div v-if="loading" class="state-box">Loading categories...</div>
      <div v-else-if="!categories.length" class="state-box">No categories yet.</div>

      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="category in categories" :key="category.id">
              <td>{{ category.name }}</td>
              <td>{{ category.dec || '—' }}</td>
              <td>
                <div class="row-actions">
                  <button class="text-button" type="button" @click="startEdit(category)">Edit</button>
                  <button class="text-button danger" type="button" @click="removeCategory(category.id)">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { createCategory, deleteCategory, fetchCategories, updateCategory } from '../services/categoryService'

const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const message = ref('')
const editingId = ref(null)
const form = reactive({
  name: '',
  dec: '',
})

const resetFeedback = () => {
  error.value = ''
  message.value = ''
}

const resetForm = () => {
  editingId.value = null
  form.name = ''
  form.dec = ''
}

const loadCategories = async () => {
  loading.value = true
  resetFeedback()

  try {
    const data = await fetchCategories()
    categories.value = Array.isArray(data) ? data : data.data || []
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Failed to load categories.'
  } finally {
    loading.value = false
  }
}

const startEdit = (category) => {
  editingId.value = category.id
  form.name = category.name || ''
  form.dec = category.dec || ''
  resetFeedback()
}

const saveCategory = async () => {
  saving.value = true
  resetFeedback()

  const payload = {
    name: form.name,
    dec: form.dec,
  }

  try {
    if (editingId.value) {
      await updateCategory(editingId.value, payload)
      message.value = 'Category updated successfully.'
    } else {
      await createCategory(payload)
      message.value = 'Category created successfully.'
    }

    resetForm()
    await loadCategories()
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Unable to save category.'
  } finally {
    saving.value = false
  }
}

const removeCategory = async (id) => {
  if (!window.confirm('Delete this category?')) {
    return
  }

  resetFeedback()

  try {
    await deleteCategory(id)
    message.value = 'Category deleted successfully.'
    if (editingId.value === id) {
      resetForm()
    }
    await loadCategories()
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Unable to delete category.'
  }
}

onMounted(loadCategories)
</script>
