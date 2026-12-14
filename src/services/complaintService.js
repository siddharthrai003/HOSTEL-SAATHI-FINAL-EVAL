import { apiRequest } from './apiClient';

/**
 * Complaint Service
 * Performs REST API calls for CRUD operations, status updates, and feedback.
 */
export const complaintService = {
  async getAllComplaints() {
    const result = await apiRequest('/api/complaints');
    return result.success ? result.complaints : [];
  },

  async getStudentComplaints(studentId) {
    const query = studentId ? `?studentId=${encodeURIComponent(studentId)}` : '';
    const result = await apiRequest(`/api/complaints${query}`);
    return result.success ? result.complaints : [];
  },

  async getComplaintById(id) {
    const result = await apiRequest(`/api/complaints/${encodeURIComponent(id)}`);
    return result.success ? result.complaint : null;
  },

  /**
   * Submits a new complaint via POST /api/complaints.
   * Rejects with an Error if validation or network/simulated dispatch fails.
   */
  async submitComplaintPromise(complaintData, simulateFailure = false) {
    const result = await apiRequest('/api/complaints', {
      method: 'POST',
      body: {
        ...complaintData,
        simulateFailure
      }
    });

    if (!result.success) {
      throw new Error(result.error || 'Failed to submit complaint.');
    }

    return result;
  },

  async updateComplaint(id, studentId, updatedFields) {
    return apiRequest(`/api/complaints/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: {
        studentId,
        ...updatedFields
      }
    });
  },

  async deleteComplaint(id, studentId) {
    const query = studentId ? `?studentId=${encodeURIComponent(studentId)}` : '';
    return apiRequest(`/api/complaints/${encodeURIComponent(id)}${query}`, {
      method: 'DELETE'
    });
  },

  async markComplaintDone(id, studentId) {
    return apiRequest(`/api/complaints/${encodeURIComponent(id)}/resolve`, {
      method: 'PATCH',
      body: { studentId }
    });
  },

  async submitFeedback(id, studentId, rating, comment) {
    return apiRequest(`/api/complaints/${encodeURIComponent(id)}/feedback`, {
      method: 'POST',
      body: { studentId, rating, comment }
    });
  }
};
