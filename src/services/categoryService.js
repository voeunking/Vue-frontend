import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')
const api = axios.create({
    baseURL: API_BASE_URL,
})

export const fetchCategories = async () => {
    const { data } = await api.get('/categories')
    return data
}

export const createCategory = async (payload) => {
    const { data } = await api.post('/categories', payload)
    return data
}

export const updateCategory = async (id, payload) => {
    const { data } = await api.put(`/categories/${id}`, payload)
    return data
}

export const deleteCategory = async (id) => {
    const { data } = await api.delete(`/categories/${id}`)
    return data
}
