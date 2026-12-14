import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 5000;
const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'db.json');
const MAX_BODY_BYTES = 10 * 1024 * 1024; // 10MB to support base64 image evidence/avatars

const SEED_DATA = {
  users: [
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
  ],
  complaints: [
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
  ],
  notifications: [
    { id: 1, text: 'Welcome to Hostel Saathi complaint management system!', time: '1 day ago', read: false },
    { id: 2, text: 'Complaint HS-8392 status updated to In Progress', time: '2 hours ago', read: false },
    { id: 3, text: 'Complaint HS-8350 marked as Resolved', time: 'Just now', read: true }
  ],
  enquiries: []
};

function ensureDatabase() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf8');
  }
}

function readDb() {
  ensureDatabase();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    complaints: Array.isArray(parsed.complaints) ? parsed.complaints : [],
    notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : []
  };
}

function writeDb(db) {
  ensureDatabase();
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

function addNotification(db, text) {
  db.notifications.unshift({
    id: Date.now() + Math.floor(Math.random() * 1000),
    text,
    time: 'Just now',
    read: false
  });
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request payload too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      raw += chunk;
    });

    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(Object.assign(new Error('Invalid JSON body.'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function generateUniqueComplaintId(complaints) {
  let newId = '';
  do {
    newId = `HS-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (complaints.some((c) => c.id === newId));
  return newId;
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;
  const method = req.method;

  // Health check
  if (method === 'GET' && pathname === '/api/health') {
    sendJson(res, 200, { ok: true, service: 'hostel-saathi-api', timestamp: new Date().toISOString() });
    return;
  }

  // Auth: Register
  if (method === 'POST' && pathname === '/api/auth/register') {
    const body = await parseJsonBody(req);
    const { name, studentId, email, phone, block, room, password, avatar } = body;

    if (!name?.trim() || !studentId?.trim() || !email?.trim() || !password) {
      sendJson(res, 400, { success: false, error: 'Name, student ID, email, and password are required.' });
      return;
    }

    const db = readDb();
    const cleanEmail = email.trim().toLowerCase();
    const cleanId = studentId.trim().toLowerCase();

    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      sendJson(res, 409, { success: false, error: 'An account with this email already exists.' });
      return;
    }

    if (db.users.some((u) => u.studentId.trim().toLowerCase() === cleanId)) {
      sendJson(res, 409, { success: false, error: 'An account with this Student Roll/ID already exists.' });
      return;
    }

    const newUser = {
      name: name.trim(),
      studentId: studentId.trim(),
      email: email.trim(),
      phone: (phone || '').trim(),
      block: block || 'Block B',
      room: (room || '').trim(),
      password,
      avatar: avatar || ''
    };

    db.users.push(newUser);
    addNotification(db, `Account created successfully for ${newUser.name} (${newUser.studentId})`);
    writeDb(db);

    sendJson(res, 201, { success: true, user: sanitizeUser(newUser) });
    return;
  }

  // Auth: Login
  if (method === 'POST' && pathname === '/api/auth/login') {
    const body = await parseJsonBody(req);
    const { identifier, password } = body;

    if (!identifier?.trim() || !password) {
      sendJson(res, 400, { success: false, error: 'Email/Student ID and password are required.' });
      return;
    }

    const db = readDb();
    const cleanId = identifier.trim().toLowerCase();
    const matchedUser = db.users.find(
      (u) =>
        (u.email.toLowerCase() === cleanId || u.studentId.toLowerCase() === cleanId) &&
        u.password === password
    );

    if (!matchedUser) {
      sendJson(res, 401, {
        success: false,
        error: 'Invalid credentials. Please verify your email/student ID and password.'
      });
      return;
    }

    sendJson(res, 200, { success: true, user: sanitizeUser(matchedUser) });
    return;
  }

  // Auth: Reset / Change Password
  if (method === 'POST' && pathname === '/api/auth/reset-password') {
    const body = await parseJsonBody(req);
    const { email, newPassword, currentPassword } = body;

    if (!email?.trim() || !newPassword || newPassword.length < 6) {
      sendJson(res, 400, { success: false, error: 'Valid email and new password (min 6 chars) are required.' });
      return;
    }

    const db = readDb();
    const cleanEmail = email.trim().toLowerCase();
    const userIndex = db.users.findIndex((u) => u.email.toLowerCase() === cleanEmail);

    if (userIndex === -1) {
      sendJson(res, 404, {
        success: false,
        error: 'No registered student account was found with this email address.'
      });
      return;
    }

    if (currentPassword !== undefined && db.users[userIndex].password !== currentPassword) {
      sendJson(res, 401, { success: false, error: 'Current password does not match our records.' });
      return;
    }

    db.users[userIndex].password = newPassword;
    addNotification(db, `Password for ${db.users[userIndex].email} was updated successfully.`);
    writeDb(db);

    sendJson(res, 200, { success: true });
    return;
  }

  // Users: Update Profile
  const userMatch = pathname.match(/^\/api\/users\/([^/]+)$/);
  if (method === 'PUT' && userMatch) {
    const studentId = decodeURIComponent(userMatch[1]);
    const body = await parseJsonBody(req);

    const db = readDb();
    const userIndex = db.users.findIndex((u) => u.studentId === studentId);
    if (userIndex === -1) {
      sendJson(res, 404, { success: false, error: 'Student record could not be found.' });
      return;
    }

    const nextEmail = (body.email ?? db.users[userIndex].email).trim();
    const duplicateEmail = db.users.some(
      (u, idx) => idx !== userIndex && u.email.toLowerCase() === nextEmail.toLowerCase()
    );
    if (duplicateEmail) {
      sendJson(res, 409, { success: false, error: 'Another account already uses this email address.' });
      return;
    }

    const updatedUser = {
      ...db.users[userIndex],
      name: (body.name ?? db.users[userIndex].name).trim(),
      email: nextEmail,
      phone: (body.phone ?? db.users[userIndex].phone).trim(),
      block: body.block ?? db.users[userIndex].block,
      room: (body.room ?? db.users[userIndex].room).trim(),
      avatar: body.avatar !== undefined ? body.avatar : db.users[userIndex].avatar
    };

    db.users[userIndex] = updatedUser;
    writeDb(db);

    sendJson(res, 200, { success: true, user: sanitizeUser(updatedUser) });
    return;
  }

  // Complaints: List (optionally filtered by studentId)
  if (method === 'GET' && pathname === '/api/complaints') {
    const db = readDb();
    const studentId = url.searchParams.get('studentId');
    const complaints = studentId
      ? db.complaints.filter((c) => c.studentId === studentId)
      : db.complaints;
    sendJson(res, 200, { success: true, complaints });
    return;
  }

  // Complaints: Create
  if (method === 'POST' && pathname === '/api/complaints') {
    const body = await parseJsonBody(req);

    if (body.simulateFailure) {
      sendJson(res, 503, {
        success: false,
        error: 'Simulated network timeout/dispatch failure. Please retry.'
      });
      return;
    }

    if (!body.title || body.title.trim().length < 5) {
      sendJson(res, 400, { success: false, error: 'Complaint title must be at least 5 characters long.' });
      return;
    }
    if (!body.category) {
      sendJson(res, 400, { success: false, error: 'Please select a valid maintenance category.' });
      return;
    }
    if (!body.priority) {
      sendJson(res, 400, { success: false, error: 'Please select a priority level.' });
      return;
    }
    if (!body.description || body.description.trim().length < 10) {
      sendJson(res, 400, {
        success: false,
        error: 'Description is too brief. Please enter at least 10 characters describing the issue.'
      });
      return;
    }
    if (!body.studentId) {
      sendJson(res, 400, {
        success: false,
        error: 'User session error: Complaint must be linked to a registered student ID.'
      });
      return;
    }

    const db = readDb();
    const newId = generateUniqueComplaintId(db.complaints);
    const newComplaint = {
      id: newId,
      studentId: body.studentId,
      studentName: body.studentName || 'Student',
      title: body.title.trim(),
      category: body.category,
      priority: body.priority,
      block: body.block,
      room: body.room,
      date: body.date || new Date().toISOString().split('T')[0],
      description: body.description.trim(),
      image: body.image || '',
      status: 'Pending',
      feedback: null,
      createdAt: new Date().toISOString()
    };

    db.complaints.unshift(newComplaint);
    addNotification(db, `Complaint ${newId} (${newComplaint.category}) was submitted successfully.`);
    writeDb(db);

    sendJson(res, 201, {
      success: true,
      complaint: newComplaint,
      message: `Complaint ${newId} registered successfully!`
    });
    return;
  }

  // Complaints: Single item routes
  const complaintFeedbackMatch = pathname.match(/^\/api\/complaints\/([^/]+)\/feedback$/);
  if (method === 'POST' && complaintFeedbackMatch) {
    const id = decodeURIComponent(complaintFeedbackMatch[1]);
    const body = await parseJsonBody(req);
    const db = readDb();
    const index = db.complaints.findIndex((c) => c.id === id);

    if (index === -1) {
      sendJson(res, 404, { success: false, error: 'Complaint not found.' });
      return;
    }
    const complaint = db.complaints[index];
    if (complaint.studentId !== body.studentId) {
      sendJson(res, 403, { success: false, error: 'Unauthorized: You can only provide feedback on your own complaints.' });
      return;
    }
    if (complaint.status !== 'Resolved') {
      sendJson(res, 400, { success: false, error: 'Feedback can only be submitted for Resolved complaints.' });
      return;
    }
    if (!body.comment || body.comment.trim().length < 5) {
      sendJson(res, 400, { success: false, error: 'Please provide feedback comments (minimum 5 characters).' });
      return;
    }

    db.complaints[index].feedback = {
      rating: Number(body.rating) || 5,
      comment: body.comment.trim(),
      submittedAt: new Date().toISOString().split('T')[0]
    };
    writeDb(db);

    sendJson(res, 200, { success: true, complaint: db.complaints[index] });
    return;
  }

  const complaintResolveMatch = pathname.match(/^\/api\/complaints\/([^/]+)\/resolve$/);
  if (method === 'PATCH' && complaintResolveMatch) {
    const id = decodeURIComponent(complaintResolveMatch[1]);
    const body = await parseJsonBody(req);
    const db = readDb();
    const index = db.complaints.findIndex((c) => c.id === id);

    if (index === -1) {
      sendJson(res, 404, { success: false, error: 'Complaint not found.' });
      return;
    }
    const complaint = db.complaints[index];
    if (complaint.studentId !== body.studentId) {
      sendJson(res, 403, { success: false, error: 'Unauthorized: You can only update your own complaints.' });
      return;
    }
    if (complaint.status === 'Resolved') {
      sendJson(res, 400, { success: false, error: 'Complaint is already marked as Resolved.' });
      return;
    }

    db.complaints[index].status = 'Resolved';
    addNotification(db, `Complaint ${id} was marked as Resolved / Done.`);
    writeDb(db);

    sendJson(res, 200, { success: true, complaint: db.complaints[index] });
    return;
  }

  const complaintMatch = pathname.match(/^\/api\/complaints\/([^/]+)$/);
  if (complaintMatch) {
    const id = decodeURIComponent(complaintMatch[1]);

    if (method === 'GET') {
      const db = readDb();
      const complaint = db.complaints.find((c) => c.id === id);
      if (!complaint) {
        sendJson(res, 404, { success: false, error: 'Complaint not found.' });
        return;
      }
      sendJson(res, 200, { success: true, complaint });
      return;
    }

    if (method === 'PUT') {
      const body = await parseJsonBody(req);
      const db = readDb();
      const index = db.complaints.findIndex((c) => c.id === id);
      if (index === -1) {
        sendJson(res, 404, { success: false, error: 'Complaint not found.' });
        return;
      }

      const complaint = db.complaints[index];
      if (complaint.studentId !== body.studentId) {
        sendJson(res, 403, { success: false, error: 'Unauthorized: You can only edit your own complaints.' });
        return;
      }
      if (complaint.status !== 'Pending') {
        sendJson(res, 400, {
          success: false,
          error: `Cannot edit complaint while it is "${complaint.status}". Only Pending complaints can be modified.`
        });
        return;
      }

      db.complaints[index] = {
        ...complaint,
        title: body.title ? body.title.trim() : complaint.title,
        category: body.category || complaint.category,
        priority: body.priority || complaint.priority,
        description: body.description ? body.description.trim() : complaint.description,
        image: body.image !== undefined ? body.image : complaint.image
      };
      writeDb(db);

      sendJson(res, 200, { success: true, complaint: db.complaints[index] });
      return;
    }

    if (method === 'DELETE') {
      const studentId = url.searchParams.get('studentId');
      const db = readDb();
      const index = db.complaints.findIndex((c) => c.id === id);
      if (index === -1) {
        sendJson(res, 404, { success: false, error: 'Complaint not found.' });
        return;
      }

      const complaint = db.complaints[index];
      if (complaint.studentId !== studentId) {
        sendJson(res, 403, { success: false, error: 'Unauthorized: You can only delete your own complaints.' });
        return;
      }
      if (complaint.status !== 'Pending') {
        sendJson(res, 400, {
          success: false,
          error: `Cannot delete complaint while it is "${complaint.status}". To maintain audit logs, only Pending complaints can be cancelled.`
        });
        return;
      }

      db.complaints = db.complaints.filter((c) => c.id !== id);
      addNotification(db, `Complaint ${id} was deleted/cancelled.`);
      writeDb(db);

      sendJson(res, 200, { success: true });
      return;
    }
  }

  // Notifications
  if (method === 'GET' && pathname === '/api/notifications') {
    const db = readDb();
    sendJson(res, 200, { success: true, notifications: db.notifications });
    return;
  }

  if (method === 'PATCH' && pathname === '/api/notifications/read-all') {
    const db = readDb();
    db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
    writeDb(db);
    sendJson(res, 200, { success: true, notifications: db.notifications });
    return;
  }

  if (method === 'DELETE' && pathname === '/api/notifications') {
    const db = readDb();
    db.notifications = [];
    writeDb(db);
    sendJson(res, 200, { success: true, notifications: [] });
    return;
  }

  // Contact Enquiries
  if (method === 'POST' && pathname === '/api/contact') {
    const body = await parseJsonBody(req);
    if (!body.name?.trim() || !body.email?.trim() || !body.subject?.trim() || !body.message?.trim()) {
      sendJson(res, 400, { success: false, error: 'All contact fields are required.' });
      return;
    }

    const db = readDb();
    const enquiry = {
      id: `ENQ-${Date.now()}`,
      name: body.name.trim(),
      email: body.email.trim(),
      subject: body.subject.trim(),
      message: body.message.trim(),
      createdAt: new Date().toISOString()
    };
    db.enquiries.unshift(enquiry);
    addNotification(db, `Official enquiry "${enquiry.subject}" sent to Warden office.`);
    writeDb(db);

    sendJson(res, 201, { success: true, enquiry });
    return;
  }

  sendJson(res, 404, { success: false, error: `Route not found: ${method} ${pathname}` });
}

const server = http.createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (err) {
    const status = err.statusCode || 500;
    sendJson(res, status, { success: false, error: err.message || 'Internal server error.' });
  }
});

ensureDatabase();
server.listen(PORT, () => {
  console.log(`Hostel Saathi REST API running at http://localhost:${PORT}`);
});
