import express from 'express';
import Database from 'better-sqlite3';

const app = express();

app.use(express.json());

// السماح للواجهة الأمامية (localhost:3000) بالتواصل مع الباك-إند (localhost:3001)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/', (req, res) => {
  return res.status(200).send({'message': 'SHIPTIVITY API. Read documentation to see API docs'});
});

// We are keeping one connection alive for the rest of the life application for simplicity
const db = new Database('./clients.db');

// Don't forget to close connection when server gets terminated
const closeDb = () => db.close();
process.on('SIGTERM', closeDb);
process.on('SIGINT', closeDb);

/**
 * Validate id input
 * @param {any} id
 */
const validateId = (id) => {
  if (Number.isNaN(id)) {
    return {
      valid: false,
      messageObj: {
        'message': 'Invalid id provided.',
        'long_message': 'Id can only be integer.',
      },
    };
  }
  const client = db.prepare('select * from clients where id = ? limit 1').get(id);
  if (!client) {
    return {
      valid: false,
      messageObj: {
        'message': 'Invalid id provided.',
        'long_message': 'Cannot find client with that id.',
      },
    };
  }
  return {
    valid: true,
  };
};

/**
 * Validate priority input
 * @param {any} priority
 */
const validatePriority = (priority) => {
  if (Number.isNaN(priority)) {
    return {
      valid: false,
      messageObj: {
        'message': 'Invalid priority provided.',
        'long_message': 'Priority can only be positive integer.',
      },
    };
  }
  return {
    valid: true,
  };
};

/**
 * Get all of the clients. Optional filter 'status'
 * GET /api/v1/clients?status={status} - list all clients, optional parameter status: 'backlog' | 'in-progress' | 'complete'
 */
app.get('/api/v1/clients', (req, res) => {
  const status = req.query.status;
  if (status) {
    if (status !== 'backlog' && status !== 'in-progress' && status !== 'complete') {
      return res.status(400).send({
        'message': 'Invalid status provided.',
        'long_message': 'Status can only be one of the following: [backlog | in-progress | complete].',
      });
    }
    const clients = db.prepare('select * from clients where status = ?').all(status);
    return res.status(200).send(clients);
  }
  const statement = db.prepare('select * from clients');
  const clients = statement.all();
  return res.status(200).send(clients);
});

/**
 * Get a client based on the id provided.
 * GET /api/v1/clients/{client_id} - get client by id
 */
app.get('/api/v1/clients/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { valid, messageObj } = validateId(id);
  if (!valid) {
    return res.status(400).send(messageObj);
  }
  return res.status(200).send(db.prepare('select * from clients where id = ?').get(id));
});

/**
 * Update client information based on the parameters provided.
 * PUT /api/v1/clients/{client_id}
 */
app.put('/api/v1/clients/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { valid, messageObj } = validateId(id);
  if (!valid) {
    return res.status(400).send(messageObj);
  }

  let { status, priority } = req.body;
  let clients = db.prepare('select * from clients').all();
  const client = clients.find(c => c.id === id);

  /* ---------- Update code below ----------*/

  if (status) {
    if (status !== 'backlog' && status !== 'in-progress' && status !== 'complete') {
      return res.status(400).send({
        'message': 'Invalid status provided.',
        'long_message': 'Status can only be one of the following: [backlog | in-progress | complete].',
      });
    }
  }

  const targetStatus = status || client.status || 'backlog';
  const oldStatus = client.status || 'backlog';
  const oldPriority = client.priority;

  if (oldStatus === targetStatus && priority && oldPriority !== priority) {
    const clientsWithDifferentStatus = clients.filter(c => (c.status || 'backlog') !== targetStatus);
    client.priority = priority - 0.5;
    const clientsWithSameStatus = clients
      .filter(c => (c.status || 'backlog') === targetStatus)
      .sort((a, b) => a.priority - b.priority)
      .map((c, index) => ({
        ...c,
        priority: index + 1,
      }));
    clients = [
      ...clientsWithDifferentStatus,
      ...clientsWithSameStatus,
    ];
  } else if (oldStatus !== targetStatus) {
    client.status = targetStatus;
    client.priority = priority ? priority - 0.5 : Number.MAX_SAFE_INTEGER;

    const clientsWithDifferentStatus = clients.filter(
      c => (c.status || 'backlog') !== oldStatus && (c.status || 'backlog') !== targetStatus
    );
    const clientsWithOldStatus = clients
      .filter(c => (c.status || 'backlog') === oldStatus)
      .sort((a, b) => a.priority - b.priority)
      .map((c, index) => ({
        ...c,
        priority: index + 1,
      }));
    const clientsWithNewStatus = clients
      .filter(c => (c.status || 'backlog') === targetStatus)
      .sort((a, b) => a.priority - b.priority)
      .map((c, index) => ({
        ...c,
        priority: index + 1,
      }));

    clients = [
      ...clientsWithDifferentStatus,
      ...clientsWithOldStatus,
      ...clientsWithNewStatus,
    ];
  }

  const updateStmt = db.prepare('update clients set status = ?, priority = ? where id = ?');
  clients.forEach(c => {
    updateStmt.run(c.status, c.priority, c.id);
  });

  const updatedClients = db.prepare('select * from clients').all();
  return res.status(200).send(updatedClients);
});

app.listen(3001);
console.log('app running on port ', 3001);