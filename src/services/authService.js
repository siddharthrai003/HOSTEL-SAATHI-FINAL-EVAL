import { apiRequest } from './apiClient';
import { storageService } from './storageService';

/**
 * Authentication Service
 * Communicates with the REST API for registration, login, password reset,
 * and profile updates while storing the active student session locally.
 */
export const authService = {
  getCurrentUser() {
    return storageService.get(storageService.KEYS.SESSION, null);
  },

  async registerUser(userData) {
    const result = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: userData
    });

    if (result.success && result.user) {
      storageService.set(storageService.KEYS.SESSION, result.user);
    }
    return result;
  },

  async loginUser(identifier, password) {
    const result = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { identifier, password }
    });

    if (result.success && result.user) {
      storageService.set(storageService.KEYS.SESSION, result.user);
    }
    return result;
  },

  logoutUser() {
    storageService.remove(storageService.KEYS.SESSION);
    return true;
  },

  async resetPassword(email, newPassword, currentPassword) {
    const body = { email, newPassword };
    if (currentPassword !== undefined) {
      body.currentPassword = currentPassword;
    }
    return apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body
    });
  },

  async updateProfile(updatedData) {
    const currentSession = this.getCurrentUser();
    if (!currentSession) {
      return { success: false, error: 'No active user session found.' };
    }

    const result = await apiRequest(
      `/api/users/${encodeURIComponent(currentSession.studentId)}`,
      {
        method: 'PUT',
        body: updatedData
      }
    );

    if (result.success && result.user) {
      storageService.set(storageService.KEYS.SESSION, result.user);
    }
    return result;
  }
};
