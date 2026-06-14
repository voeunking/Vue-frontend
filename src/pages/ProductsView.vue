<template>
  <div class="page-grid products-grid">
    <section class="card form-card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Products</p>
          <h3>{{ editingId ? 'Edit product' : 'Create product' }}</h3>
        </div>
        <button v-if="editingId" class="ghost-button" type="button" @click="resetForm">Cancel edit</button>
      </div>

      <form class="form" @submit.prevent="saveProduct">
        <label>
          <span>Name</span>
          <input v-model.trim="form.name" type="text" placeholder="Wireless Mouse" required />
        </label>

        <label>
          <span>Description</span>
          <textarea v-model.trim="form.dec" rows="3" placeholder="Product description"></textarea>
        </label>

        <div class="two-up">
          <label>
            <span>Price</span>
            <input v-model.number="form.price" type="number" min="0" step="0.01" placeholder="25.00" required />
          </label>

          <label>
            <span>Qty</span>
            <input v-model.number="form.qty" type="number" min="0" step="1" placeholder="10" required />
          </label>
        </div>

        <label>
          <span>Category</span>
          <select v-model="form.category_id" required>
            <option disabled value="">Select a category</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>
        </label>

        <div class="form-actions">
          <button class="primary-button" type="submit" :disabled="saving || !categories.length">
            {{ saving ? 'Saving...' : editingId ? 'Update product' : 'Create product' }}
          </button>
          <button class="secondary-button" type="button" @click="reloadAll" :disabled="loading">
            Refresh
          </button>
        </div>
      </form>

      <p v-if="message" class="success-message">{{ message }}</p>
      <p v-if="error" class="error-message">{{ error }}</p>
    </section>

    <section class="card list-card wide-card">
      <div class="card-header">
        <div>
          <p class="eyebrow">Inventory</p>
          <h3>Saved products</h3>
        </div>
        <span class="count-pill">{{ products.length }} items</span>
      </div>

      <div v-if="loading" class="state-box">Loading products...</div>
      <div v-else-if="!products.length" class="state-box">No products yet.</div>

      <div v-else class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Description</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product.id">
              <td>{{ product.name }}</td>
              <td>{{ resolveCategoryName(product) }}</td>
              <td>{{ formatPrice(product.price) }}</td>
              <td>{{ product.qty }}</td>
              <td>{{ product.dec || '—' }}</td>
              <td>
                <div class="row-actions">
                  <button class="text-button" type="button" @click="startEdit(product)">Edit</button>
                  <button class="text-button danger" type="button" @click="removeProduct(product.id)">Delete</button>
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
import { computed, onMounted, reactive, ref } from 'vue'
import { fetchCategories } from '../services/categoryService'
import { createProduct, deleteProduct, fetchProducts, updateProduct } from '../services/productService'

const products = ref([])
const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const error = ref('')
const message = ref('')
const editingId = ref(null)
const form = reactive({
  name: '',
  dec: '',
  price: 0,
  qty: 0,
  category_id: '',
})

const categoryLookup = computed(() => {
  return categories.value.reduce((lookup, category) => {
    lookup[category.id] = category.name
    return lookup
  }, {})
})

const resetFeedback = () => {
  error.value = ''
  message.value = ''
}

const resetForm = () => {
  editingId.value = null
  form.name = ''
  form.dec = ''
  form.price = 0
  form.qty = 0
  form.category_id = ''
}

const loadCategories = async () => {
  const data = await fetchCategories()
  categories.value = Array.isArray(data) ? data : data.data || []
}

const loadProducts = async () => {
  const data = await fetchProducts()
  products.value = Array.isArray(data) ? data : data.data || []
}

const reloadAll = async () => {
  loading.value = true
  resetFeedback()

  try {
    await Promise.all([loadCategories(), loadProducts()])
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Failed to load products.'
  } finally {
    loading.value = false
  }
}

const startEdit = (product) => {
  editingId.value = product.id
  form.name = product.name || ''
  form.dec = product.dec || ''
  form.price = Number(product.price ?? 0)
  form.qty = Number(product.qty ?? 0)
  form.category_id = product.category_id || product.category?.id || ''
  resetFeedback()
}

const saveProduct = async () => {
  saving.value = true
  resetFeedback()

  const payload = {
    name: form.name,
    dec: form.dec,
    price: Number(form.price),
    qty: Number(form.qty),
    category_id: Number(form.category_id),
  }

  try {
    if (editingId.value) {
      await updateProduct(editingId.value, payload)
      message.value = 'Product updated successfully.'
    } else {
      await createProduct(payload)
      message.value = 'Product created successfully.'
    }

    resetForm()
    await loadProducts()
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Unable to save product.'
  } finally {
    saving.value = false
  }
}

const removeProduct = async (id) => {
  if (!window.confirm('Delete this product?')) {
    return
  }

  resetFeedback()

  try {
    await deleteProduct(id)
    message.value = 'Product deleted successfully.'
    if (editingId.value === id) {
      resetForm()
    }
    await loadProducts()
  } catch (requestError) {
    error.value = requestError?.response?.data?.message || 'Unable to delete product.'
  }
}

const resolveCategoryName = (product) => {
  return product.category?.name || categoryLookup.value[product.category_id] || 'Unassigned'
}

const formatPrice = (price) => {
  const value = Number(price || 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

onMounted(reloadAll)
</script>
