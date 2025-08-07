import { Pool } from 'pg';

// Database connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

// Profile interface
export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  headline: string;
  summary: string;
  location: string;
  experience: number; // years of experience
  education: string[];
  skills: string[];
  currentRole: string;
  company: string;
  industry: string;
  profileEmbedding?: number[]; // vector embedding
  createdAt: Date;
  updatedAt: Date;
}

// Search filters interface
export interface SearchFilters {
  query?: string;
  location?: string;
  skills?: string[];
  minExperience?: number;
  maxExperience?: number;
  education?: string[];
  role?: string;
  industry?: string;
  sortBy?: 'relevance' | 'experience' | 'location';
}

// Database initialization
export async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    // Enable pgvector extension
    await client.query('CREATE EXTENSION IF NOT EXISTS vector;');
    
    // Create profiles table with full-text search and vector support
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
        profile_embedding vector(768), -- Google AI embedding dimension
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Create full-text search index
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
    
    // Create vector index for similarity search
    await client.query(`
      CREATE INDEX IF NOT EXISTS profiles_embedding_idx ON profiles 
      USING ivfflat (profile_embedding vector_cosine_ops) 
      WITH (lists = 100);
    `);
    
    // Create indexes for common filters
    await client.query(`
      CREATE INDEX IF NOT EXISTS profiles_location_idx ON profiles (location);
      CREATE INDEX IF NOT EXISTS profiles_experience_idx ON profiles (experience);
      CREATE INDEX IF NOT EXISTS profiles_skills_idx ON profiles USING gin(skills);
      CREATE INDEX IF NOT EXISTS profiles_education_idx ON profiles USING gin(education);
    `);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Profile operations
export async function createProfile(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>): Promise<Profile> {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      INSERT INTO profiles (
        first_name, last_name, headline, summary, location, experience,
        education, skills, current_role, company, industry, profile_embedding
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `, [
      profile.firstName, profile.lastName, profile.headline, profile.summary,
      profile.location, profile.experience, profile.education, profile.skills,
      profile.currentRole, profile.company, profile.industry, profile.profileEmbedding
    ]);
    
    return mapRowToProfile(result.rows[0]);
  } finally {
    client.release();
  }
}

// Smart search with hybrid approach
export async function searchProfiles(filters: SearchFilters, limit: number = 20): Promise<Profile[]> {
  const client = await pool.connect();
  
  try {
    let query = `
      SELECT *,
        CASE 
          WHEN $1 != '' THEN ts_rank(
            to_tsvector('english', 
              first_name || ' ' || last_name || ' ' || 
              headline || ' ' || COALESCE(summary, '') || ' ' ||
              current_role || ' ' || COALESCE(company, '') || ' ' ||
              COALESCE(industry, '') || ' ' || 
              array_to_string(skills, ' ')
            ),
            plainto_tsquery('english', $1)
          )
          ELSE 0
        END as relevance_score
      FROM profiles
      WHERE 1=1
    `;
    
    const params: any[] = [filters.query || ''];
    let paramIndex = 2;
    
    // Add filters
    if (filters.location) {
      query += ` AND location ILIKE $${paramIndex}`;
      params.push(`%${filters.location}%`);
      paramIndex++;
    }
    
    if (filters.skills && filters.skills.length > 0) {
      query += ` AND skills && $${paramIndex}`;
      params.push(filters.skills);
      paramIndex++;
    }
    
    if (filters.minExperience !== undefined) {
      query += ` AND experience >= $${paramIndex}`;
      params.push(filters.minExperience);
      paramIndex++;
    }
    
    if (filters.maxExperience !== undefined) {
      query += ` AND experience <= $${paramIndex}`;
      params.push(filters.maxExperience);
      paramIndex++;
    }
    
    if (filters.education && filters.education.length > 0) {
      query += ` AND education && $${paramIndex}`;
      params.push(filters.education);
      paramIndex++;
    }
    
    if (filters.role) {
      query += ` AND current_role ILIKE $${paramIndex}`;
      params.push(`%${filters.role}%`);
      paramIndex++;
    }
    
    if (filters.industry) {
      query += ` AND industry ILIKE $${paramIndex}`;
      params.push(`%${filters.industry}%`);
      paramIndex++;
    }
    
    // Add sorting
    switch (filters.sortBy) {
      case 'experience':
        query += ` ORDER BY experience DESC, relevance_score DESC`;
        break;
      case 'location':
        query += ` ORDER BY location, relevance_score DESC`;
        break;
      default: // relevance
        query += ` ORDER BY relevance_score DESC, experience DESC`;
    }
    
    query += ` LIMIT $${paramIndex}`;
    params.push(limit);
    
    const result = await client.query(query, params);
    return result.rows.map(mapRowToProfile);
  } finally {
    client.release();
  }
}

// Vector similarity search
export async function findSimilarProfiles(profileId: string, limit: number = 10): Promise<Profile[]> {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      SELECT *, 
        1 - (profile_embedding <=> (SELECT profile_embedding FROM profiles WHERE id = $1)) as similarity
      FROM profiles 
      WHERE id != $1 AND profile_embedding IS NOT NULL
      ORDER BY profile_embedding <=> (SELECT profile_embedding FROM profiles WHERE id = $1)
      LIMIT $2
    `, [profileId, limit]);
    
    return result.rows.map(mapRowToProfile);
  } finally {
    client.release();
  }
}

// Job matching using vector similarity
export async function findMatchingProfiles(jobDescription: string, limit: number = 20): Promise<Profile[]> {
  const client = await pool.connect();
  
  try {
    // This would require generating embedding for job description first
    // For now, we'll use full-text search as fallback
    const result = await client.query(`
      SELECT *,
        ts_rank(
          to_tsvector('english', 
            first_name || ' ' || last_name || ' ' || 
            headline || ' ' || COALESCE(summary, '') || ' ' ||
            current_role || ' ' || COALESCE(company, '') || ' ' ||
            COALESCE(industry, '') || ' ' || 
            array_to_string(skills, ' ')
          ),
          plainto_tsquery('english', $1)
        ) as relevance_score
      FROM profiles
      WHERE profile_embedding IS NOT NULL
      ORDER BY relevance_score DESC
      LIMIT $2
    `, [jobDescription, limit]);
    
    return result.rows.map(mapRowToProfile);
  } finally {
    client.release();
  }
}

// Helper function to map database row to Profile interface
function mapRowToProfile(row: any): Profile {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    headline: row.headline,
    summary: row.summary,
    location: row.location,
    experience: row.experience,
    education: row.education || [],
    skills: row.skills || [],
    currentRole: row.current_role,
    company: row.company,
    industry: row.industry,
    profileEmbedding: row.profile_embedding,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export { pool }; 