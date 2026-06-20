import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/+$/, '')
const api = axios.create({
    baseURL: API_BASE_URL,
})

export const fetchProducts = async () => {
    const { data } = await api.get('/products')
    return data
}

export const createProduct = async (payload) => {
    const { data } = await api.post('/products', payload)
    return data
}

export const updateProduct = async (id, payload) => {
    const { data } = await api.put(`/products/${id}`, payload)
    return data
}

export const deleteProduct = async (id) => {
    const { data } = await api.delete(`/products/${id}`)
    return data
}
