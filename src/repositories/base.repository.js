const db = require('../config/db');

class BaseRepository {
  constructor(tableName) {
    this.tableName = tableName;
  }

  /**
   * Fetch all records
   */
  async findAll() {
    const data = await db.read();
    return data[this.tableName] || [];
  }

  /**
   * Find record by ID
   */
  async findById(id) {
    const records = await this.findAll();
    return records.find(item => item.id === parseInt(id, 10)) || null;
  }

  /**
   * Create new record with auto-increment ID and timestamps
   */
  async create(recordData) {
    const data = await db.read();
    if (!data[this.tableName]) {
      data[this.tableName] = [];
    }

    const records = data[this.tableName];
    const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;

    const newRecord = {
      id: newId,
      ...recordData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    records.push(newRecord);
    await db.write(data);
    return newRecord;
  }

  /**
   * Update existing record by ID
   */
  async update(id, updateData) {
    const data = await db.read();
    const records = data[this.tableName] || [];
    const index = records.findIndex(item => item.id === parseInt(id, 10));

    if (index === -1) {
      return null;
    }

    const updatedRecord = {
      ...records[index],
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    // Prevent overriding the ID
    updatedRecord.id = parseInt(id, 10);

    records[index] = updatedRecord;
    await db.write(data);
    return updatedRecord;
  }

  /**
   * Delete record by ID
   */
  async delete(id) {
    const data = await db.read();
    const records = data[this.tableName] || [];
    const index = records.findIndex(item => item.id === parseInt(id, 10));

    if (index === -1) {
      return false;
    }

    records.splice(index, 1);
    await db.write(data);
    return true;
  }
}

module.exports = BaseRepository;
