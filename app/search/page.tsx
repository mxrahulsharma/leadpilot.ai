'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import ProfileCard from '@/components/ProfileCard';
import { Search } from 'lucide-react';

const DEMO_USERS = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Smith',
    headline: 'React Developer',
    summary: 'Frontend developer with 5 years experience in React and TypeScript.',
    location: 'San Francisco, CA',
    experience: 5,
    education: ['Stanford University'],
    skills: ['React', 'TypeScript', 'JavaScript'],
    currentRole: 'Frontend Developer',
    company: 'TechCorp',
    industry: 'Technology',
  },
  {
    id: '2',
    firstName: 'Bob',
    lastName: 'Johnson',
    headline: 'Data Scientist',
    summary: 'Data scientist with Python, SQL, and ML experience.',
    location: 'New York, NY',
    experience: 4,
    education: ['NYU'],
    skills: ['Python', 'SQL', 'Machine Learning'],
    currentRole: 'Data Scientist',
    company: 'DataWorks',
    industry: 'Finance',
  },
  {
    id: '3',
    firstName: 'Carol',
    lastName: 'Lee',
    headline: 'Marketing Manager',
    summary: 'Marketing expert with digital and brand strategy experience.',
    location: 'Austin, TX',
    experience: 6,
    education: ['UT Austin'],
    skills: ['Marketing', 'SEO', 'Brand Strategy'],
    currentRole: 'Marketing Manager',
    company: 'MarketMakers',
    industry: 'Retail',
  },
];

interface SearchFilters {
  query: string;
  location: string;
  skills: string[];
  minExperience: number;
  maxExperience: number;
  role: string;
  industry: string;
  sortBy: 'relevance' | 'experience' | 'location';
}

export default function SearchPage() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [filters, setFilters] = useState<SearchFilters | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = (newFilters: SearchFilters) => {
    setLoading(true);
    setError(null);
    setSearched(true);
    setFilters(newFilters);
    // Only show users if at least one filter is set
    const hasAnyFilter =
      newFilters.query ||
      newFilters.location ||
      (newFilters.skills && newFilters.skills.length > 0) ||
      newFilters.minExperience > 0 ||
      newFilters.maxExperience < 50 ||
      newFilters.role ||
      newFilters.industry;
    if (!hasAnyFilter) {
      setProfiles([]);
      setLoading(false);
      return;
    }
    // Filter demo users
    let results = DEMO_USERS.filter((user) => {
      if (newFilters.query && !(
        user.firstName.toLowerCase().includes(newFilters.query.toLowerCase()) ||
        user.lastName.toLowerCase().includes(newFilters.query.toLowerCase()) ||
        user.headline.toLowerCase().includes(newFilters.query.toLowerCase()) ||
        user.summary.toLowerCase().includes(newFilters.query.toLowerCase())
      )) return false;
      if (newFilters.location && !user.location.toLowerCase().includes(newFilters.location.toLowerCase())) return false;
      if (newFilters.skills && newFilters.skills.length > 0) {
        const userSkills = user.skills.map((s: string) => s.toLowerCase());
        if (!newFilters.skills.some(skill => userSkills.includes(skill.toLowerCase()))) return false;
      }
      if (newFilters.minExperience && user.experience < newFilters.minExperience) return false;
      if (newFilters.maxExperience && user.experience > newFilters.maxExperience) return false;
      if (newFilters.role && !user.currentRole.toLowerCase().includes(newFilters.role.toLowerCase())) return false;
      if (newFilters.industry && !user.industry.toLowerCase().includes(newFilters.industry.toLowerCase())) return false;
      return true;
    });
    setProfiles(results);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">LeadPilot.ai Search</h1>
      </header>
      <SearchBar onSearch={handleSearch} loading={loading} />
      <div className="space-y-4">
        {!searched && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-linkedin-blue mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Apply at least one filter to see matching leads</h3>
            <p className="text-gray-600">Use the filters above to find the leads you want to reach out to.</p>
          </div>
        )}
        {searched && !loading && (!filters || profiles.length === 0) && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No leads found</h3>
            <p className="text-gray-600">Try adjusting your filters to find matching leads.</p>
          </div>
        )}
        {searched && !loading && profiles.length > 0 && (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Found {profiles.length} lead{profiles.length !== 1 ? 's' : ''} on LinkedIn
              </h2>
            </div>
            <div className="grid gap-4">
              {profiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
