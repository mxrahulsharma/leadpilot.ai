import { NextRequest, NextResponse } from 'next/server';
import { findMatchingProfiles } from '@/lib/database';
import { semanticSearch } from '@/lib/embeddings';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { jobDescription, useSemantic = true, limit = 20 } = body;
    
    if (!jobDescription) {
      return NextResponse.json(
        { success: false, error: 'Job description is required' },
        { status: 400 }
      );
    }
    
    let results;
    
    if (useSemantic) {
      // Use semantic search with embeddings
      results = await semanticSearch(jobDescription, limit);
    } else {
      // Use full-text search as fallback
      results = await findMatchingProfiles(jobDescription, limit);
    }
    
    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
      jobDescription,
      searchType: useSemantic ? 'semantic' : 'full-text',
    });
    
  } catch (error) {
    console.error('Job matching error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to find matching profiles' },
      { status: 500 }
    );
  }
} 