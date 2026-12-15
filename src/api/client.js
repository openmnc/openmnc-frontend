import axios from 'axios'

const getBaseURL = () => {
  const envUrl = import.meta.env.VITE_API_URL
  if (!envUrl) {
    if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      return '/api'
    }
    // Production default: connects directly to your live Render backend API
    return 'https://openmnc-backend.onrender.com/api'
  }
  const trimmed = envUrl.replace(/\/+$/, '')
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

const rawClient = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach JWT token if available
rawClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('openmnc_admin_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 globally
rawClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (Array.isArray(error.response?.data?.detail)) {
      error.response.data.detail = error.response.data.detail.map(item => `${(item.loc || []).slice(1).join('.')}: ${item.msg}`).join('; ')
    }
    if (error.response?.status === 401) {
      localStorage.removeItem('openmnc_admin_token')
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login'
      }
    }
    return Promise.reject(error)
  }
)

// ---------------------------------------------------------------------------
// High-Speed In-Memory Client Cache & Request De-duplication Layer
// Eliminates navigation waits: 0ms instant renders on tab switching & back/forward
// ---------------------------------------------------------------------------
const CACHE_TTL_MS = 1000 * 60 * 10 // 10 minutes fresh
const STALE_REFRESH_THRESHOLD_MS = 1000 * 60 * 5 // 5 minutes stale threshold

const memoryCache = new Map()
const inFlightRequests = new Map()

const getCacheKey = (url, config = {}) => {
  const paramsStr = config.params ? JSON.stringify(config.params) : ''
  return `${url}::${paramsStr}`
}

export const clearClientCache = (prefix = '') => {
  if (!prefix) {
    memoryCache.clear()
  } else {
    for (const key of memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        memoryCache.delete(key)
      }
    }
  }
}

/**
 * Prefetch an API endpoint on link hover so data is in RAM before the click.
 */
export const prefetchApi = (url, config = {}) => {
  const key = getCacheKey(url, config)
  const cached = memoryCache.get(key)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return Promise.resolve(cached.response)
  }
  return cachedGet(url, config).catch(() => {})
}

// Public blog reads are also kept in localStorage, so a returning visitor sees articles
// instantly even when the Render backend is asleep. The page then refreshes quietly.
const PERSIST_TTL_MS = 1000 * 60 * 60 * 6
const isPersistable = (url) => url === '/blogs' || (url.startsWith('/blogs/') && !url.includes('/admin'))
const readPersisted = (key) => {
  try {
    const raw = localStorage.getItem(`omc:${key}`)
    if (!raw) return null
    const { t, data } = JSON.parse(raw)
    if (Date.now() - t > PERSIST_TTL_MS) return null
    return { timestamp: t, response: { data, status: 200, statusText: 'OK', headers: {}, config: {}, fromCache: true } }
  } catch { return null }
}
const writePersisted = (key, response) => {
  try { localStorage.setItem(`omc:${key}`, JSON.stringify({ t: Date.now(), data: response.data })) } catch { /* storage full or blocked */ }
}

const refresh = (key, url, config) => {
  if (inFlightRequests.has(key)) return inFlightRequests.get(key)
  const request = rawClient
    .get(url, config)
    .then((response) => {
      memoryCache.set(key, { timestamp: Date.now(), response })
      if (isPersistable(url)) writePersisted(key, response)
      return response
    })
    .finally(() => { inFlightRequests.delete(key) })
  inFlightRequests.set(key, request)
  return request
}

const cachedGet = async (url, config = {}) => {
  // Never cache anything private: admin screens, signed-in requests, candidate tracking.
  const isPrivate = config.headers?.Authorization || localStorage.getItem('openmnc_admin_token') || url.includes('/admin') || url.startsWith('/careers')
  if (isPrivate) return rawClient.get(url, config)

  const key = getCacheKey(url, config)
  const cached = memoryCache.get(key)
  if (cached) {
    const age = Date.now() - cached.timestamp
    if (age < CACHE_TTL_MS) {
      if (age > STALE_REFRESH_THRESHOLD_MS) refresh(key, url, config).catch(() => {})
      return cached.response
    }
  }

  if (isPersistable(url)) {
    const saved = readPersisted(key)
    if (saved) {
      memoryCache.set(key, saved)
      refresh(key, url, config).catch(() => {})
      return saved.response
    }
  }
  return refresh(key, url, config)
}

// Wakes the backend while the visitor is still reading the first screen.
export const warmBackend = () => {
  if (typeof window === 'undefined') return
  const run = () => { rawClient.get('/blogs', { params: { limit: 1 } }).catch(() => {}) }
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 4000 })
  else setTimeout(run, 2000)
}

// Wrap apiClient proxy so all existing calls automatically benefit from 0ms RAM caching
const apiClient = {
  ...rawClient,
  get: cachedGet,
  post: (url, data, config) => {
    clearClientCache()
    return rawClient.post(url, data, config)
  },
  put: (url, data, config) => {
    clearClientCache()
    return rawClient.put(url, data, config)
  },
  patch: (url, data, config) => {
    clearClientCache()
    return rawClient.patch(url, data, config)
  },
  delete: (url, config) => {
    clearClientCache()
    return rawClient.delete(url, config)
  },
}

export default apiClient
