'use client';

import { useState } from 'react';
import { Search, Filter } from 'lucide-react';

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

interface SearchBarProps {
  onSearch: (filters: SearchFilters) => void;
  loading?: boolean;
}

export default function SearchBar({ onSearch, loading = false }: SearchBarProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    location: '',
    skills: [],
    minExperience: 0,
    maxExperience: 50,
    role: '',
    industry: '',
    sortBy: 'relevance',
  });

  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = () => {
    onSearch(filters);
  };

  return (
    <div className="card mb-6">
      {/* Main Search Bar */}
      <div className="flex gap-4 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search for skills, roles, companies..."
            value={filters.query}
            onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="input-field pl-10"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filters
        </button>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {/* Basic Filters */}
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                placeholder="City, State, or Country"
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role/Title
              </label>
              <input
                type="text"
                placeholder="e.g., Software Engineer"
                value={filters.role}
                onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Industry
              </label>
              <input
                type="text"
                placeholder="e.g., Technology"
                value={filters.industry}
                onChange={(e) => setFilters(prev => ({ ...prev, industry: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Experience (years)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minExperience}
                  onChange={(e) => setFilters(prev => ({ ...prev, minExperience: parseInt(e.target.value) || 0 }))}
                  className="input-field"
                  min="0"
                />
                <span className="self-center text-gray-500">-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxExperience}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxExperience: parseInt(e.target.value) || 50 }))}
                  className="input-field"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Sort Options */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort by
            </label>
            <div className="flex gap-4">
              {[
                { value: 'relevance', label: 'Best Match' },
                { value: 'experience', label: 'Most Experienced' },
                { value: 'location', label: 'Location' },
              ].map((option) => (
                <label key={option.value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="sortBy"
                    value={option.value}
                    checked={filters.sortBy === option.value}
                    onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
                    className="text-linkedin-blue"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 