import apiClient from './client.js'

export const careersApi = {
  // Public jobs
  getAll: (params = {}) => apiClient.get('/careers', { params }),
  getAllAdmin: () => apiClient.get('/careers/all'),
  getById: (id) => apiClient.get(`/careers/${id}`),
  create: (data) => apiClient.post('/careers', data),
  update: (id, data) => apiClient.put(`/careers/${id}`, data),
  delete: (id) => apiClient.delete(`/careers/${id}`),

  // Candidate applications (Zero-Storage resume handling)
  uploadResume: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.post('/careers/upload-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  apply: (data) => apiClient.post('/careers/apply', data),
  trackApplications: (email, trackingCode) =>
    apiClient.get('/careers/track/my-applications', {
      params: { email },
      headers: { 'X-Tracking-Code': trackingCode },
    }),
  requestCandidateOtp: (email) => apiClient.post('/careers/track/request-otp', { email }),
  verifyCandidateOtp: (email, otp) => apiClient.post('/careers/track/verify-otp', { email, otp }),
  trackWithCandidateSession: (email, sessionToken) => apiClient.get('/careers/track/my-applications', {
    params: { email }, headers: { 'X-Candidate-Session': sessionToken },
  }),

  // HR applicant management
  getApplications: (params = {}) => apiClient.get('/careers/admin/applications', { params }),
  updateApplicationStatus: (id, data) =>
    apiClient.put(`/careers/admin/applications/${id}/status`, data),
  deleteApplication: (id) => apiClient.delete(`/careers/admin/applications/${id}`),
}

export default careersApi
