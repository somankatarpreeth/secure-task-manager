const BaseRepository = require('./base.repository');

class UserRepository extends BaseRepository {
  constructor() {
    super('users');
  }

  /**
   * Find a user by email address (case-insensitive)
   */
  async findByEmail(email) {
    if (!email) return null;
    const users = await this.findAll();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  }
}

module.exports = new UserRepository();
