// Talks to the Spring Boot backend. Change the address in .env (VITE_API_URL) if the backend runs somewhere else.
const BASE = (import.meta.env.VITE_API_URL || 'https://thesarg.tech').replace(/\/$/, '')
console.log("API BASE URL:", BASE)
const KEY = 'laviab_token'
export const getToken = () => localStorage.getItem(KEY)
export const setToken = t => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY))
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message)
    this.status = status
    this.errors = errors || {}
  }
}
export async function api(path, {method = 'GET', body} = {}) {
  const headers = {'Content-Type': 'application/json'}
  const t = getToken()
  if (t) headers.Authorization = 'Bearer ' + t
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please check that the backend is running.', 0)
  }
  let data = null
  try {
    data = await res.json()
  } catch {}
  if (!res.ok)
    throw new ApiError(
      (data && data.message) || 'Something went wrong. Please try again.',
      res.status,
      data && (data.details || data.errors),
    )
  return data
}

// Same as api() but sends a FormData body (file upload). The browser sets the multipart Content-Type itself.
export async function apiForm(path, formData, {method = 'POST'} = {}) {
  const headers = {}
  const t = getToken()
  if (t) headers.Authorization = 'Bearer ' + t
  let res
  try {
    res = await fetch(BASE + path, {method, headers, body: formData})
  } catch {
    throw new ApiError('Cannot reach the server. Please check that the backend is running.', 0)
  }
  let data = null
  try {
    data = await res.json()
  } catch {}
  if (!res.ok)
    throw new ApiError(
      (data && data.message) || 'Something went wrong. Please try again.',
      res.status,
      data && (data.details || data.errors),
    )
  return data
}
