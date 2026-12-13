import { storageService } from './storageService';

/**
 * Authentication Service
 * Manages demo student registration, credential verification, session handling,
 * and profile updates using LocalStorage.
 *
 * NOTE FOR COLLEGE EVALUATION:
 * In a production web application, authentication is performed on a secure backend server
 * with encrypted passwords (e.g. bcrypt) and secure HTTP-only JWT cookies/sessions.
 * This frontend implementation uses LocalStorage strictly for college demonstration.
 */
export const authService = {
  getUsers() {
    return storageService.get(storageService.KEYS.USERS, []);
  },

  getCurrentUser() {
    return storageService.get(storageService.KEYS.SESSION, null);
  },

  /**
   * Registers a new student account
   * Validates duplicate email and student ID
   */
  registerUser(userData) {
    const users = this.getUsers();

    // Check duplicate email
    const emailExists = users.some(
      u => u.email.toLowerCase() === userData.email.trim().toLowerCase()
    );
    if (emailExists) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    // Check duplicate student ID
    const idExists = users.some(
      u => u.studentId.trim().toLowerCase() === userData.studentId.trim().toLowerCase()
    );
    if (idExists) {
      return { success: false, error: 'An account with this Student Roll/ID already exists.' };
    }

    // Add new user to list
    const newUser = {
      name: userData.name.trim(),
      studentId: userData.studentId.trim(),
      email: userData.email.trim(),
      phone: userData.phone.trim(),
      block: userData.block,
      room: userData.room.trim(),
      password: userData.password,
      avatar: userData.avatar || ''
    };

    users.push(newUser);
    storageService.set(storageService.KEYS.USERS, users);

    // Set active session for the newly registered student
    storageService.set(storageService.KEYS.SESSION, newUser);

    // Add welcoming notification
    const notifications = storageService.get(storageService.KEYS.NOTIFICATIONS, []);
    notifications.unshift({
      id: Date.now(),
      text: `Account created successfully for ${newUser.name} (${newUser.studentId})`,
      time: 'Just now',
      read: false
    });
    storageService.set(storageService.KEYS.NOTIFICATIONS, notifications);

    return { success: true, user: newUser };
  },

  /**
   * Verifies credentials against registered demo accounts
   */
  loginUser(identifier, password) {
    const users = this.getUsers();
    const cleanId = identifier.trim().toLowerCase();

    const matchedUser = users.find(
      u =>
        (u.email.toLowerCase() === cleanId || u.studentId.toLowerCase() === cleanId) &&
        u.password === password
    );

    if (!matchedUser) {
      return {
        success: false,
        error: 'Invalid credentials. Please verify your email/student ID and password.'
      };
    }

    // Set active session
    storageService.set(storageService.KEYS.SESSION, matchedUser);

    return { success: true, user: matchedUser };
  },

  /**
   * Clears the active session
   */
  logoutUser() {
    storageService.remove(storageService.KEYS.SESSION);
    return true;
  },

  /**
   * Demo password reset - updates password for an existing registered email
   */
  resetPassword(email, newPassword) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const userIndex = users.findIndex(u => u.email.toLowerCase() === cleanEmail);

    if (userIndex === -1) {
      return {
        success: false,
        error: 'No registered student account was found with this email address.'
      };
    }

    users[userIndex].password = newPassword;
    storageService.set(storageService.KEYS.USERS, users);

    // Also update current session if the active user changed their password
    const currentSession = this.getCurrentUser();
    if (currentSession && currentSession.email.toLowerCase() === cleanEmail) {
      currentSession.password = newPassword;
      storageService.set(storageService.KEYS.SESSION, currentSession);
    }

    // Add notification
    const notifications = storageService.get(storageService.KEYS.NOTIFICATIONS, []);
    notifications.unshift({
      id: Date.now(),
      text: `Password for ${users[userIndex].email} was updated successfully.`,
      time: 'Just now',
      read: false
    });
    storageService.set(storageService.KEYS.NOTIFICATIONS, notifications);

    return { success: true };
  },

  /**
   * Updates profile fields for the logged in student
   */
  updateProfile(updatedData) {
    const users = this.getUsers();
    const currentSession = this.getCurrentUser();

    if (!currentSession) {
      return { success: false, error: 'No active user session found.' };
    }

    const userIndex = users.findIndex(u => u.studentId === currentSession.studentId);
    if (userIndex === -1) {
      return { success: false, error: 'Student record could not be found.' };
    }

    // Update editable fields
    const updatedUser = {
      ...users[userIndex],
      name: updatedData.name.trim(),
      email: updatedData.email.trim(),
      phone: updatedData.phone.trim(),
      block: updatedData.block,
      room: updatedData.room.trim(),
      avatar: updatedData.avatar !== undefined ? updatedData.avatar : users[userIndex].avatar
    };

    users[userIndex] = updatedUser;
    storageService.set(storageService.KEYS.USERS, users);
    storageService.set(storageService.KEYS.SESSION, updatedUser);

    return { success: true, user: updatedUser };
  }
};
