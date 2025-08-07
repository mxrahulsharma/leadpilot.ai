import { GoogleGenerativeAI } from '@google/generative-ai';
import { Profile } from './database';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || 'AIzaSyBiNqIoac5K3A-qARctWax5LxP8g-Et91k');

// Generate embedding for profile text using Google AI
export async function generateProfileEmbedding(profile: Profile): Promise<number[]> {
  try {
    // Create a comprehensive text representation of the profile
    const profileText = `
      ${profile.firstName} ${profile.lastName}
      ${profile.headline}
      ${profile.summary || ''}
      ${profile.currentRole} at ${profile.company}
      ${profile.industry}
      ${profile.location}
      ${profile.experience} years of experience
      Skills: ${profile.skills.join(', ')}
      Education: ${profile.education.join(', ')}
    `.trim();

    // Use Google AI embedding model
    const embeddingModel = genAI.getGenerativeModel({ model: 'embedding-001' });
    const result = await embeddingModel.embedContent(profileText);
    const embedding = await result.embedding;

    return embedding.values;
  } catch (error) {
    console.error('Error generating embedding:', error);
    throw new Error('Failed to generate profile embedding');
  }
}

// Generate embedding for job description using Google AI
export async function generateJobEmbedding(jobDescription: string): Promise<number[]> {
  try {
    const embeddingModel = genAI.getGenerativeModel({ model: 'embedding-001' });
    const result = await embeddingModel.embedContent(jobDescription);
    const embedding = await result.embedding;

    return embedding.values;
  } catch (error) {
    console.error('Error generating job embedding:', error);
    throw new Error('Failed to generate job embedding');
  }
}

// Update profile embedding in database
export async function updateProfileEmbedding(profileId: string, profile: Profile): Promise<void> {
  const { pool } = await import('./database');
  const client = await pool.connect();
  
  try {
    const embedding = await generateProfileEmbedding(profile);
    
    await client.query(`
      UPDATE profiles 
      SET profile_embedding = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [embedding, profileId]);
    
    console.log(`Updated embedding for profile ${profileId}`);
  } catch (error) {
    console.error('Error updating profile embedding:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Batch update embeddings for multiple profiles
export async function batchUpdateEmbeddings(profiles: Profile[]): Promise<void> {
  console.log(`Starting batch update for ${profiles.length} profiles`);
  
  for (const profile of profiles) {
    try {
      await updateProfileEmbedding(profile.id, profile);
      // Add small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    } catch (error) {
      console.error(`Failed to update embedding for profile ${profile.id}:`, error);
    }
  }
  
  console.log('Batch embedding update completed');
}

// Semantic similarity search using embeddings
export async function semanticSearch(query: string, limit: number = 20): Promise<Profile[]> {
  const { pool } = await import('./database');
  const client = await pool.connect();
  
  try {
    const queryEmbedding = await generateJobEmbedding(query);
    
    const result = await client.query(`
      SELECT *, 
        1 - (profile_embedding <=> $1) as similarity_score
      FROM profiles 
      WHERE profile_embedding IS NOT NULL
      ORDER BY profile_embedding <=> $1
      LIMIT $2
    `, [queryEmbedding, limit]);
    
    return result.rows.map((row: any) => ({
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
    }));
  } finally {
    client.release();
  }
}

// Hybrid search combining full-text and semantic search
export async function hybridSearch(
  query: string, 
  filters: any = {}, 
  limit: number = 20
): Promise<Profile[]> {
  try {
    // Get semantic search results
    const semanticResults = await semanticSearch(query, limit);
    
    // Get full-text search results
    const { searchProfiles } = await import('./database');
    const textResults = await searchProfiles({ query, ...filters }, limit);
    
    // Combine and rank results
    const combined = new Map<string, { profile: Profile; score: number }>();
    
    // Add semantic results with high weight
    semanticResults.forEach((profile, index) => {
      const score = (limit - index) / limit; // Higher score for better ranked results
      combined.set(profile.id, { profile, score: score * 0.7 });
    });
    
    // Add text results with lower weight
    textResults.forEach((profile, index) => {
      const score = (limit - index) / limit;
      const existing = combined.get(profile.id);
      if (existing) {
        existing.score += score * 0.3;
      } else {
        combined.set(profile.id, { profile, score: score * 0.3 });
      }
    });
    
    // Sort by combined score
    const sortedResults = Array.from(combined.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.profile);
    
    return sortedResults;
  } catch (error) {
    console.error('Error in hybrid search:', error);
    // Fallback to text search only
    const { searchProfiles } = await import('./database');
    return await searchProfiles({ query, ...filters }, limit);
  }
} 