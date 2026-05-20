const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DB_DIR, 'db.json');
const TEMP_DB_FILE = path.join(DB_DIR, 'db.tmp.json');

// Memory cache for super-fast read operations
let dbCache = null;
let writeQueue = Promise.resolve();

const db = {
  /**
   * Initializes the database, folders, and default seeds if not existing
   */
  async initialize() {
    try {
      // Ensure data directory exists
      await fs.mkdir(DB_DIR, { recursive: true });

      let fileExists = false;
      try {
        await fs.access(DB_FILE);
        fileExists = true;
      } catch (err) {
        fileExists = false;
      }

      if (!fileExists) {
        console.log('[DB] Database file not found. Seeding default tables and records...');
        await this.seed();
      } else {
        // Load cache
        const data = await fs.readFile(DB_FILE, 'utf8');
        dbCache = JSON.parse(data);
        console.log('[DB] Database loaded successfully from storage.');
      }
    } catch (error) {
      console.error('[DB] Failed to initialize database:', error);
      throw error;
    }
  },

  /**
   * Reads data from cache (fallback to file if cache is empty)
   */
  async read() {
    if (dbCache) {
      return dbCache;
    }
    try {
      const data = await fs.readFile(DB_FILE, 'utf8');
      dbCache = JSON.parse(data);
      return dbCache;
    } catch (err) {
      // Fallback in case of emergency
      dbCache = { users: [], tasks: [] };
      return dbCache;
    }
  },

  /**
   * Writes data atomically using transactional file renaming
   */
  async write(data) {
    dbCache = data;
    // Chain writes to prevent concurrent writing issues
    writeQueue = writeQueue.then(async () => {
      try {
        const jsonStr = JSON.stringify(data, null, 2);
        // Write to temp file first (atomic write preparation)
        await fs.writeFile(TEMP_DB_FILE, jsonStr, 'utf8');
        // Rename temp file to target file (atomic operation on both POSIX and Windows)
        await fs.rename(TEMP_DB_FILE, DB_FILE);
      } catch (error) {
        console.error('[DB] Transactional write failed:', error);
        throw error;
      }
    });
    return writeQueue;
  },

  /**
   * Seed default accounts and data
   */
  async seed() {
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('AdminPass123!', salt);
    const userPasswordHash = await bcrypt.hash('UserPass123!', salt);

    const initialData = {
      users: [
        {
          id: 1,
          name: "System Administrator",
          email: "admin@synctask.com",
          passwordHash: adminPasswordHash,
          role: "admin",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 2,
          name: "John Doe",
          email: "user@synctask.com",
          passwordHash: userPasswordHash,
          role: "user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ],
      tasks: [
        {
          id: 1,
          title: "Design System Architecture",
          description: "Establish structural diagrams, database entities, and component folders for the SyncTask assignment.",
          status: "completed",
          priority: "high",
          dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // 2 days from now
          userId: 2,
          createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          updatedAt: new Date(Date.now() - 86400000).toISOString()
        },
        {
          id: 2,
          title: "Configure JWT authentication",
          description: "Implement payload signing, client headers, and token middleware validation on routes.",
          status: "in_progress",
          priority: "high",
          dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
          userId: 2,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 3,
          title: "Build Swagger endpoint",
          description: "Define OpenAPI 3.0 yaml/json structures and wire the interactive Swagger UI panel.",
          status: "pending",
          priority: "medium",
          dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
          userId: 2,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        {
          id: 4,
          title: "Audit system loggers",
          description: "Perform system-wide security audit and double-check logs to prevent leak of hashed details.",
          status: "pending",
          priority: "medium",
          dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          userId: 1, // Admin task
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]
    };

    await this.write(initialData);
    console.log('[DB] Seeding completed: Seeding Admin and User with pre-hashed credentials.');
  }
};

module.exports = db;
