/**
 * Storage Service - Reliable LocalStorage Data Management
 * Handles reading, writing, updating, and removing data safely with error handling.
 */

const STORAGE_KEYS = {
  USERS: 'hostelsaathi_users',
  SESSION: 'hostelsaathi_session',
  COMPLAINTS: 'hostelsaathi_complaints',
  NOTIFICATIONS: 'hostelsaathi_notifications',
  THEME: 'hostelsaathi_theme'
};

// Seed demo users (College demonstration only - NOT for production)
const DEFAULT_DEMO_USERS = [
  {
    name: 'Aarav Sharma',
    studentId: 'HS2024-8849',
    email: 'aarav.sharma@hostel.edu',
    password: 'password123',
    phone: '+91 98765 43210',
    block: 'Block B',
    room: '304',
    avatar: ''
  },
  {
    name: 'Priya Patel',
    studentId: 'HS2024-9120',
    email: 'priya.patel@hostel.edu',
    password: 'password123',
    phone: '+91 98765 43211',
    block: 'Block D',
    room: '108',
    avatar: ''
  }
];

// Seed complaints associated with specific student IDs for isolation testing
const DEFAULT_COMPLAINTS = [
  {
    id: 'HS-8401',
    studentId: 'HS2024-8849',
    studentName: 'Aarav Sharma',
    title: 'Air Conditioner Leaking Water',
    description: 'The split AC unit in Room 304 is dripping water onto the desk area constantly.',
    category: 'Electrical',
    block: 'Block B',
    room: '304',
    priority: 'High',
    status: 'Pending',
    date: '2026-07-31',
    image: '/assets/images/hero.png',
    feedback: null
  },
  {
    id: 'HS-8392',
    studentId: 'HS2024-8849',
    studentName: 'Aarav Sharma',
    title: 'High Ping & Frequent Wi-Fi Disconnections',
    description: 'Wi-Fi access point in 3rd floor corridor keeps dropping connection during evening hours.',
    category: 'Internet/Wi-Fi',
    block: 'Block B',
    room: '304',
    priority: 'Medium',
    status: 'In Progress',
    date: '2026-07-30',
    image: '/assets/images/study.png',
    feedback: null
  },
  {
    id: 'HS-8350',
    studentId: 'HS2024-8849',
    studentName: 'Aarav Sharma',
    title: 'Bathroom Tap Handle Loose',
    description: 'Main cold water tap in washroom block B-3 is leaking slightly due to loose threading.',
    category: 'Plumbing',
    block: 'Block B',
    room: '304',
    priority: 'Low',
    status: 'Resolved',
    date: '2026-07-27',
    image: '',
    feedback: {
      rating: 5,
      comment: 'Fixed very quickly by the maintenance team. Excellent response time!',
      submittedAt: '2026-07-28'
    }
  },
  {
    id: 'HS-8290',
    studentId: 'HS2024-9120',
    studentName: 'Priya Patel',
    title: 'Study Chair Cushion Torn',
    description: 'Ergonomic chair provided in room requires re-stitching or replacement.',
    category: 'Furniture',
    block: 'Block D',
    room: '108',
    priority: 'Low',
    status: 'Resolved',
    date: '2026-07-22',
    image: '',
    feedback: {
      rating: 4,
      comment: 'Replaced with a new comfortable chair within 2 days.',
      submittedAt: '2026-07-24'
    }
  },
  {
    id: 'HS-8210',
    studentId: 'HS2024-9120',
    studentName: 'Priya Patel',
    title: 'Corridor Light Fixture Flickering',
    description: 'LED panel in 1st floor east wing hallway flickers continuously.',
    category: 'Electrical',
    block: 'Block D',
    room: '108',
    priority: 'Medium',
    status: 'Resolved',
    date: '2026-07-15',
    image: '',
    feedback: null
  }
];

const DEFAULT_NOTIFICATIONS = [
  { id: 1, text: 'Welcome to Hostel Saathi complaint management system!', time: '1 day ago', read: false },
  { id: 2, text: 'Complaint HS-8392 status updated to In Progress', time: '2 hours ago', read: false },
  { id: 3, text: 'Complaint HS-8350 marked as Resolved', time: 'Just now', read: true }
];

export const storageService = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null || item === undefined || item === 'undefined') return defaultValue;
      return JSON.parse(item);
    } catch (error) {
      console.error(`Error reading key "${key}" from localStorage:`, error);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error saving key "${key}" to localStorage:`, error);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing key "${key}" from localStorage:`, error);
      return false;
    }
  },

  /**
   * Initializes default data in localStorage only if keys do not exist.
   * Also migrates legacy complaints that lack a studentId so existing data works smoothly!
   */
  initStorage() {
    if (localStorage.getItem(STORAGE_KEYS.USERS) === null) {
      this.set(STORAGE_KEYS.USERS, DEFAULT_DEMO_USERS);
    }

    // Complaints initialization & migration
    const rawComplaints = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
    if (rawComplaints === null) {
      this.set(STORAGE_KEYS.COMPLAINTS, DEFAULT_COMPLAINTS);
    } else {
      try {
        const parsed = JSON.parse(rawComplaints);
        if (Array.isArray(parsed)) {
          let updated = false;
          const migrated = parsed.map(c => {
            if (!c.studentId) {
              updated = true;
              const assignedId = (c.room === '108' || c.room === '102' || c.block === 'Block D' || c.block === 'Block A')
                ? 'HS2024-9120'
                : 'HS2024-8849';
              return {
                ...c,
                studentId: assignedId,
                studentName: assignedId === 'HS2024-9120' ? 'Priya Patel' : 'Aarav Sharma'
              };
            }
            return c;
          });
          if (updated) {
            this.set(STORAGE_KEYS.COMPLAINTS, migrated);
          }
        }
      } catch (e) {
        this.set(STORAGE_KEYS.COMPLAINTS, DEFAULT_COMPLAINTS);
      }
    }

    if (localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS) === null) {
      this.set(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    }

    if (localStorage.getItem(STORAGE_KEYS.THEME) === null) {
      localStorage.setItem(STORAGE_KEYS.THEME, 'light');
    }

    // Auto-seed active session with Aarav Sharma by default if no session exists,
    // so that History, Profile, Feedback, and Dashboard work immediately out of the box!
    if (localStorage.getItem(STORAGE_KEYS.SESSION) === null || localStorage.getItem(STORAGE_KEYS.SESSION) === 'undefined') {
      this.set(STORAGE_KEYS.SESSION, DEFAULT_DEMO_USERS[0]);
    }
  },

  KEYS: STORAGE_KEYS
};
