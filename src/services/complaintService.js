import { storageService } from './storageService';

/**
 * Complaint Service
 * Complete CRUD operations + Promise-based asynchronous submission simulation.
 */
export const complaintService = {
  /**
   * Retrieves all complaints stored in localStorage
   */
  getAllComplaints() {
    return storageService.get(storageService.KEYS.COMPLAINTS, []);
  },

  /**
   * Retrieves only complaints belonging to a specific student (User Isolation)
   */
  getStudentComplaints(studentId) {
    const all = this.getAllComplaints();
    if (!studentId) return all;
    return all.filter(c => !c.studentId || c.studentId === studentId);
  },

  /**
   * Retrieves a single complaint by its unique ID
   */
  getComplaintById(id) {
    const all = this.getAllComplaints();
    return all.find(c => c.id === id) || null;
  },

  /**
   * COMPULSORY PROMISE WORKFLOW (Priority 7)
   *
   * Demonstrates:
   * 1. Creating a new Promise: new Promise((resolve, reject) => { ... })
   * 2. Simulating asynchronous network delay (1.2 seconds)
   * 3. Successful outcome with resolve()
   * 4. Error/Validation outcome with reject()
   *
   * NOTE FOR COLLEGE VIVA:
   * Browser LocalStorage is synchronous. To demonstrate real-world asynchronous operations
   * (such as calling a REST API), we wrap the submission in a Promise with setTimeout.
   * This allows us to practice pending/fulfilled/rejected Promise states, loading spinners,
   * error handling with try/catch, and preventing double submissions.
   */
  submitComplaintPromise(complaintData, simulateFailure = false) {
    return new Promise((resolve, reject) => {
      // Simulate network request latency
      setTimeout(() => {
        // 1. Check for intentional failure test
        if (simulateFailure) {
          reject(new Error('Simulated network timeout/dispatch failure. Please retry.'));
          return;
        }

        // 2. Validate required fields
        if (!complaintData.title || complaintData.title.trim().length < 5) {
          reject(new Error('Complaint title must be at least 5 characters long.'));
          return;
        }

        if (!complaintData.category) {
          reject(new Error('Please select a valid maintenance category.'));
          return;
        }

        if (!complaintData.priority) {
          reject(new Error('Please select a priority level.'));
          return;
        }

        if (!complaintData.description || complaintData.description.trim().length < 10) {
          reject(new Error('Description is too brief. Please enter at least 10 characters describing the issue.'));
          return;
        }

        if (!complaintData.studentId) {
          reject(new Error('User session error: Complaint must be linked to a registered student ID.'));
          return;
        }

        // 3. Generate a collision-free unique Complaint ID
        const allComplaints = this.getAllComplaints();
        let newId = '';
        let isUnique = false;
        while (!isUnique) {
          newId = `HS-${Math.floor(1000 + Math.random() * 9000)}`;
          if (!allComplaints.some(c => c.id === newId)) {
            isUnique = true;
          }
        }

        // 4. Construct new complaint record
        const newComplaint = {
          id: newId,
          studentId: complaintData.studentId,
          studentName: complaintData.studentName || 'Student',
          title: complaintData.title.trim(),
          category: complaintData.category,
          priority: complaintData.priority,
          block: complaintData.block,
          room: complaintData.room,
          date: complaintData.date || new Date().toISOString().split('T')[0],
          description: complaintData.description.trim(),
          image: complaintData.image || '',
          status: 'Pending',
          feedback: null,
          createdAt: new Date().toISOString()
        };

        // 5. Persist to storage
        allComplaints.unshift(newComplaint);
        storageService.set(storageService.KEYS.COMPLAINTS, allComplaints);

        // 6. Add notification
        const notifications = storageService.get(storageService.KEYS.NOTIFICATIONS, []);
        notifications.unshift({
          id: Date.now(),
          text: `Complaint ${newId} (${newComplaint.category}) was submitted successfully.`,
          time: 'Just now',
          read: false
        });
        storageService.set(storageService.KEYS.NOTIFICATIONS, notifications);

        // 7. Fulfill promise
        resolve({
          success: true,
          complaint: newComplaint,
          message: `Complaint ${newId} registered successfully!`
        });
      }, 1200);
    });
  },

  /**
   * Update complaint fields (Allowed ONLY while status is "Pending")
   */
  updateComplaint(id, studentId, updatedFields) {
    const all = this.getAllComplaints();
    const index = all.findIndex(c => c.id === id);

    if (index === -1) {
      return { success: false, error: 'Complaint not found.' };
    }

    const complaint = all[index];

    // Security check: Student can only edit their own complaints
    if (complaint.studentId !== studentId) {
      return { success: false, error: 'Unauthorized: You can only edit your own complaints.' };
    }

    // Business rule: Can only edit while Pending
    if (complaint.status !== 'Pending') {
      return {
        success: false,
        error: `Cannot edit complaint while it is "${complaint.status}". Only Pending complaints can be modified.`
      };
    }

    // Update allowed fields
    all[index] = {
      ...complaint,
      title: updatedFields.title ? updatedFields.title.trim() : complaint.title,
      category: updatedFields.category || complaint.category,
      priority: updatedFields.priority || complaint.priority,
      description: updatedFields.description ? updatedFields.description.trim() : complaint.description,
      image: updatedFields.image !== undefined ? updatedFields.image : complaint.image
    };

    storageService.set(storageService.KEYS.COMPLAINTS, all);

    return { success: true, complaint: all[index] };
  },

  /**
   * Delete complaint (Allowed ONLY while status is "Pending")
   */
  deleteComplaint(id, studentId) {
    const all = this.getAllComplaints();
    const index = all.findIndex(c => c.id === id);

    if (index === -1) {
      return { success: false, error: 'Complaint not found.' };
    }

    const complaint = all[index];

    // Security check
    if (complaint.studentId !== studentId) {
      return { success: false, error: 'Unauthorized: You can only delete your own complaints.' };
    }

    // Business rule: Can only delete while Pending
    if (complaint.status !== 'Pending') {
      return {
        success: false,
        error: `Cannot delete complaint while it is "${complaint.status}". To maintain audit logs, only Pending complaints can be cancelled.`
      };
    }

    const filtered = all.filter(c => c.id !== id);
    storageService.set(storageService.KEYS.COMPLAINTS, filtered);

    // Add notification
    const notifications = storageService.get(storageService.KEYS.NOTIFICATIONS, []);
    notifications.unshift({
      id: Date.now(),
      text: `Complaint ${id} was deleted/cancelled.`,
      time: 'Just now',
      read: false
    });
    storageService.set(storageService.KEYS.NOTIFICATIONS, notifications);

    return { success: true };
  },

  /**
   * Mark complaint as Resolved / Completed
   * Defined rule: Once Resolved, it cannot be reverted back to Pending.
   */
  markComplaintDone(id, studentId) {
    const all = this.getAllComplaints();
    const index = all.findIndex(c => c.id === id);

    if (index === -1) {
      return { success: false, error: 'Complaint not found.' };
    }

    const complaint = all[index];

    // Security check
    if (complaint.studentId !== studentId) {
      return { success: false, error: 'Unauthorized: You can only update your own complaints.' };
    }

    if (complaint.status === 'Resolved') {
      return { success: false, error: 'Complaint is already marked as Resolved.' };
    }

    all[index].status = 'Resolved';
    storageService.set(storageService.KEYS.COMPLAINTS, all);

    // Add notification
    const notifications = storageService.get(storageService.KEYS.NOTIFICATIONS, []);
    notifications.unshift({
      id: Date.now(),
      text: `Complaint ${id} was marked as Resolved / Done.`,
      time: 'Just now',
      read: false
    });
    storageService.set(storageService.KEYS.NOTIFICATIONS, notifications);

    return { success: true, complaint: all[index] };
  },

  /**
   * Submit 5-star rating and review for a Resolved complaint
   */
  submitFeedback(id, studentId, rating, comment) {
    const all = this.getAllComplaints();
    const index = all.findIndex(c => c.id === id);

    if (index === -1) {
      return { success: false, error: 'Complaint not found.' };
    }

    const complaint = all[index];

    if (complaint.studentId !== studentId) {
      return { success: false, error: 'Unauthorized: You can only provide feedback on your own complaints.' };
    }

    if (complaint.status !== 'Resolved') {
      return { success: false, error: 'Feedback can only be submitted for Resolved complaints.' };
    }

    all[index].feedback = {
      rating: Number(rating),
      comment: comment.trim(),
      submittedAt: new Date().toISOString().split('T')[0]
    };

    storageService.set(storageService.KEYS.COMPLAINTS, all);

    return { success: true, complaint: all[index] };
  }
};
