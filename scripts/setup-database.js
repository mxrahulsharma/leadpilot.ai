const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function setupDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Setting up database...');
    
    // Enable pgvector extension
    await client.query('CREATE EXTENSION IF NOT EXISTS vector;');
    console.log('✓ pgvector extension enabled');
    
    // Create profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        headline VARCHAR(200) NOT NULL,
        summary TEXT,
        location VARCHAR(200),
        experience INTEGER DEFAULT 0,
        education TEXT[],
        skills TEXT[],
        current_role VARCHAR(200),
        company VARCHAR(200),
        industry VARCHAR(100),
        profile_embedding vector(768),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✓ Profiles table created');
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS profiles_fts_idx ON profiles 
      USING gin(to_tsvector('english', 
        first_name || ' ' || last_name || ' ' || 
        headline || ' ' || COALESCE(summary, '') || ' ' ||
        current_role || ' ' || COALESCE(company, '') || ' ' ||
        COALESCE(industry, '') || ' ' || 
        array_to_string(skills, ' ')
      ));
    `);
    console.log('✓ Full-text search index created');
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS profiles_embedding_idx ON profiles 
      USING ivfflat (profile_embedding vector_cosine_ops) 
      WITH (lists = 100);
    `);
    console.log('✓ Vector search index created');
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS profiles_location_idx ON profiles (location);
      CREATE INDEX IF NOT EXISTS profiles_experience_idx ON profiles (experience);
      CREATE INDEX IF NOT EXISTS profiles_skills_idx ON profiles USING gin(skills);
      CREATE INDEX IF NOT EXISTS profiles_education_idx ON profiles USING gin(education);
    `);
    console.log('✓ Filter indexes created');
    
    console.log('Database setup completed successfully!');
    
  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

setupDatabase().catch(console.error); 