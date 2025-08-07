// app/api/search/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { searchProfiles, SearchFilters } from '@/lib/database';
import { hybridSearch } from '@/lib/embeddings';
import { fallbackProfiles } from '@/lib/fallback';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    
    // Extract search parameters
    const query = searchParams.get('q') || '';
    const location = searchParams.get('location') || '';
    const skills = searchParams.get('skills')?.split(',').filter(Boolean) || [];
    const minExperience = parseInt(searchParams.get('minExperience') || '0');
    const maxExperience = parseInt(searchParams.get('maxExperience') || '50');
    const education = searchParams.get('education')?.split(',').filter(Boolean) || [];
    const role = searchParams.get('role') || '';
    const industry = searchParams.get('industry') || '';
    const sortBy = searchParams.get('sortBy') as 'relevance' | 'experience' | 'location' || 'relevance';
    const limit = parseInt(searchParams.get('limit') || '20');
    const useHybrid = searchParams.get('hybrid') === 'true';

    const filters: SearchFilters = {
      query,
      location,
      skills,
      minExperience,
      maxExperience,
      education,
      role,
      industry,
      sortBy,
    };

    let results;

    try {
      if (useHybrid && query) {
        results = await hybridSearch(query, filters, limit);
      } else {
        results = await searchProfiles(filters, limit);
      }
    } catch (dbError) {
      // Fallback logic
      const hasAnyFilter =
        query || location || skills.length || minExperience > 0 || maxExperience < 50 || education.length || role || industry;

      results = hasAnyFilter
        ? fallbackProfiles.filter(profile => {
            if (query) {
              const text = `${profile.firstName} ${profile.lastName} ${profile.headline} ${profile.summary} ${profile.skills.join(' ')}`.toLowerCase();
              if (!text.includes(query.toLowerCase())) return false;
            }
            if (location && !profile.location.toLowerCase().includes(location.toLowerCase())) return false;
            if (skills.length && !skills.some(skill => profile.skills.map(s => s.toLowerCase()).includes(skill.toLowerCase())))
              return false;
            if (profile.experience < minExperience || profile.experience > maxExperience) return false;
            if (education.length && !education.some(edu => profile.education.map(e => e.toLowerCase()).includes(edu.toLowerCase())))
              return false;
            if (role && !profile.currentRole.toLowerCase().includes(role.toLowerCase())) return false;
            if (industry && !profile.industry.toLowerCase().includes(industry.toLowerCase())) return false;
            return true;
          }).slice(0, limit)
        : fallbackProfiles.slice(0, limit);
    }

    return NextResponse.json({
      success: true,
      data: results,
      count: results.length,
      filters,
      usingFallback: true,
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to search profiles',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
