// API Configuration
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://komprai.app.br/api'

// API Client
class APIClient {
  constructor(baseURL) {
    this.baseURL = baseURL
  }

  getToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token')
    }
    return null
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const token = this.getToken()
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.message || 'API Error')
      }
      
      return data
    } catch (error) {
      console.error('API Request Error:', error)
      throw error
    }
  }

  // ============ AUTH ============
  async login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  }

  async getMe() {
    return this.request('/auth/me')
  }

  async forgotPassword(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  }

  async resetPassword(token, password) {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    })
  }

  // ============ LOCATION ============
  async getUserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        (error) => {
          reject(error)
        }
      )
    })
  }

  async getLocationFromIP() {
    try {
      const response = await fetch('https://ipapi.co/json/')
      const data = await response.json()
      return {
        city: data.city,
        state: data.region_code,
        country: data.country_name,
        latitude: data.latitude,
        longitude: data.longitude,
      }
    } catch (error) {
      console.error('IP location error:', error)
      return null
    }
  }

  async getAddressFromCoords(lat, lng) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      )
      const data = await response.json()
      return {
        city: data.address.city || data.address.town || data.address.village,
        state: data.address.state,
        country: data.address.country,
        full: data.display_name,
      }
    } catch (error) {
      console.error('Geocoding error:', error)
      return null
    }
  }

  async validateCEP(cep) {
    return this.request('/auth/verify-cep', {
      method: 'POST',
      body: JSON.stringify({ cep }),
    })
  }

  // ============ PRODUCTS ============
  async getProducts(params = {}) {
    const query = new URLSearchParams(params).toString()
    return this.request(`/products?${query}`)
  }

  async getProduct(id) {
    return this.request(`/products/${id}`)
  }

  // ============ CATEGORIES ============
  async getCategories() {
    return this.request('/categories')
  }

  async getCategory(slug) {
    return this.request(`/categories/${slug}`)
  }

  // ============ VENDORS (LOJAS) ============
  async getVendors(params = {}) {
    const query = new URLSearchParams(params).toString()
    return this.request(`/vendors?${query}`)
  }

  async getVendor(id) {
    return this.request(`/vendors/${id}`)
  }

  // ============ ORDERS ============
  async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    })
  }

  async getOrders() {
    return this.request('/users/orders')
  }

  async getOrder(id) {
    return this.request(`/users/orders/${id}`)
  }

  // ============ ADDRESSES ============
  async getAddresses() {
    return this.request('/users/addresses')
  }

  async addAddress(addressData) {
    return this.request('/users/addresses', {
      method: 'POST',
      body: JSON.stringify(addressData),
    })
  }

  async updateAddress(id, addressData) {
    return this.request(`/users/addresses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(addressData),
    })
  }

  async deleteAddress(id) {
    return this.request(`/users/addresses/${id}`, {
      method: 'DELETE',
    })
  }

  // ============ MESSAGES ============
  async getConversations() {
    return this.request('/messages/conversations')
  }

  async getConversation(id) {
    return this.request(`/messages/conversations/${id}`)
  }

  async sendMessage(conversationId, message) {
    return this.request('/messages/messages', {
      method: 'POST',
      body: JSON.stringify({ conversation_id: conversationId, message }),
    })
  }

  // ============ CHATBOT ============
  async chatWithAI(message) {
    return this.request('/chatbot/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    })
  }
}

export const api = new APIClient(API_URL)
