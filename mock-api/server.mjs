import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_PATH = path.join(__dirname, 'db.seed.json');
const DB_PATH = path.join(__dirname, 'db.json');
const PORT = Number(process.env.PORT || 3001);

function ensureDb(forceSeed = false) {
  if (forceSeed || !fs.existsSync(DB_PATH)) {
    const seed = fs.readFileSync(SEED_PATH, 'utf-8');
    fs.writeFileSync(DB_PATH, seed, 'utf-8');
  }
}

function readTasks() {
  ensureDb(false);
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function writeTasks(tasks) {
  fs.writeFileSync(DB_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

if (process.argv.includes('--seed')) {
  ensureDb(true);
  console.log('Seeded mock-api/db.json from mock-api/db.seed.json');
  process.exit(0);
}

ensureDb(false);

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { status: 'ok', timestamp: new Date().toISOString() });
    }

    if (pathname === '/api/tasks/reset' && req.method === 'POST') {
      ensureDb(true);
      return sendJson(res, 200, readTasks());
    }

    if (pathname === '/api/tasks' && req.method === 'GET') {
      let tasks = readTasks();
      const status = url.searchParams.get('status');
      const priority = url.searchParams.get('priority');
      const q = url.searchParams.get('q')?.toLowerCase().trim();
      if (status && status !== 'all') tasks = tasks.filter((t) => t.status === status);
      if (priority && priority !== 'all') tasks = tasks.filter((t) => t.priority === priority);
      if (q) {
        tasks = tasks.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            (t.description || '').toLowerCase().includes(q) ||
            (t.category || '').toLowerCase().includes(q)
        );
      }
      return sendJson(res, 200, tasks);
    }

    if (pathname === '/api/tasks' && req.method === 'POST') {
      const body = await parseBody(req);
      if (!body.title || typeof body.title !== 'string' || body.title.trim().length < 3) {
        return sendJson(res, 400, { message: 'Task title must be at least 3 characters.' });
      }
      const tasks = readTasks();
      const now = new Date().toISOString();
      const newTask = {
        id: `task-${Date.now()}`,
        title: body.title.trim(),
        description: (body.description || '').trim(),
        status: body.status || 'todo',
        priority: body.priority || 'medium',
        category: (body.category || 'General').trim(),
        dueDate: body.dueDate || '',
        assignee: (body.assignee || '').trim(),
        tags: Array.isArray(body.tags) ? body.tags : [],
        createdAt: now,
        updatedAt: now,
      };
      tasks.unshift(newTask);
      writeTasks(tasks);
      return sendJson(res, 201, newTask);
    }

    const match = pathname.match(/^\/api\/tasks\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const tasks = readTasks();
      const idx = tasks.findIndex((t) => t.id === id);

      if (req.method === 'GET') {
        if (idx === -1) return sendJson(res, 404, { message: `Task "${id}" not found.` });
        return sendJson(res, 200, tasks[idx]);
      }

      if (req.method === 'PUT' || req.method === 'PATCH') {
        if (idx === -1) return sendJson(res, 404, { message: `Task "${id}" not found.` });
        const body = await parseBody(req);
        const updated = {
          ...tasks[idx],
          ...body,
          id: tasks[idx].id,
          createdAt: tasks[idx].createdAt,
          updatedAt: new Date().toISOString(),
        };
        if (!updated.title || updated.title.trim().length < 3) {
          return sendJson(res, 400, { message: 'Task title must be at least 3 characters.' });
        }
        tasks[idx] = updated;
        writeTasks(tasks);
        return sendJson(res, 200, updated);
      }

      if (req.method === 'DELETE') {
        if (idx === -1) return sendJson(res, 404, { message: `Task "${id}" not found.` });
        const [removed] = tasks.splice(idx, 1);
        writeTasks(tasks);
        return sendJson(res, 200, { deleted: true, id: removed.id });
      }
    }

    return sendJson(res, 404, { message: 'Endpoint not found' });
  } catch (err) {
    return sendJson(res, 500, { message: err instanceof Error ? err.message : 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log(`TaskFlow Mock REST API listening on http://localhost:${PORT}/api`);
});
