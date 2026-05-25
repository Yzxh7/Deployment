import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://127.0.0.1:8000'

// Create axios instance with default headers
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Add response error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.status, error.response?.data)
    return Promise.reject(error)
  }
)

export const getEntries = async () => {
  const response = await apiClient.get('/entries')
  return response.data
}

export const getStats = async () => {
  const response = await apiClient.get('/stats')
  return response.data
}

export const getEntryById = async (id) => {
  const response = await apiClient.get(`/entries/${id}`)
  return response.data
}

export const updateEntry = async (id, payload) => {
  const response = await apiClient.patch(`/entries/${id}`, payload)
  return response.data
}

export const exportCSV = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/export/csv`,
      {
        responseType: 'blob',
        headers: {
          'Accept': 'text/csv'
        }
      }
    )

    // Ensure blob is created with correct type
    const blob = new Blob(
      [response.data],
      { type: 'text/csv; charset=utf-8' }
    )

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'review_report.csv')
    document.body.appendChild(link)

    link.click()

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }, 100)

  } catch (error) {
    console.error('CSV Export failed:', error)
    throw new Error('Failed to export CSV. Please try again.')
  }
}

export const exportPDF = async () => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/export/pdf`,
      {
        responseType: 'blob',
        headers: {
          'Accept': 'application/pdf'
        }
      }
    )

    // Ensure blob is created with correct type
    const blob = new Blob(
      [response.data],
      { type: 'application/pdf' }
    )

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'review_report.pdf')
    document.body.appendChild(link)

    link.click()

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }, 100)

  } catch (error) {
    console.error('PDF Export failed:', error)
    throw new Error('Failed to export PDF. Please try again.')
  }
}