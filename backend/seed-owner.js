const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

dotenv.config({ path: path.join(__dirname, '.env') });

async function seedOwner() {
  const { DATABASE_URL } = process.env;
  if (!DATABASE_URL) throw new Error('Missing required environment variable: DATABASE_URL');

  const pool = new Pool({ connectionString: DATABASE_URL });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existingOwner = await client.query(
      `SELECT id, username FROM users
       WHERE role = 'OWNER'
       ORDER BY created_at
       LIMIT 1
       FOR UPDATE`
    );
    if (existingOwner.rowCount) {
      await client.query('COMMIT');
      console.log(`Owner account ${existingOwner.rows[0].username} already exists; credentials unchanged`);
      return;
    }

    const OWNER_USERNAME = String(process.env.OWNER_USERNAME || '').trim().toLowerCase();
    const { OWNER_PASSWORD } = process.env;
    if (!OWNER_USERNAME) throw new Error('Missing required environment variable: OWNER_USERNAME');
    if (!/^[a-z0-9._-]{3,40}$/.test(OWNER_USERNAME)) throw new Error('OWNER_USERNAME must be 3-40 characters and use letters, numbers, dots, underscores, or hyphens');
    if (!OWNER_PASSWORD) throw new Error('Missing required environment variable: OWNER_PASSWORD');
    if (OWNER_PASSWORD.length < 8) throw new Error('OWNER_PASSWORD must be at least 8 characters long');

    const passwordHash = await bcrypt.hash(OWNER_PASSWORD, 12);
    const result = await client.query(
      `INSERT INTO users (full_name, username, password_hash, role, store_id)
       VALUES ('Shop Owner', $1, $2, 'OWNER', NULL)
       RETURNING username`,
      [OWNER_USERNAME, passwordHash]
    );
    await client.query('COMMIT');
    console.log(`Owner account configured with username ${result.rows[0].username}`);
  } catch (error) {
    await client.query('ROLLBACK');
    if (error.code === '23505') throw new Error('OWNER_USERNAME is already used by another account');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedOwner().catch((error) => {
  console.error(`Owner seed failed: ${error.message}`);
  process.exitCode = 1;
});
