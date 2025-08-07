# LeadPilot.ai

A powerful, scalable lead search and matching system built with Next.js, PostgreSQL, and Google AI embeddings. Features smart search capabilities with both full-text and semantic search.

## 🚀 Features

- **Smart Search**: Hybrid search combining full-text and semantic search
- **Advanced Filtering**: Filter by location, skills, experience, education, role, and industry
- **Vector Search**: Semantic similarity search using Google AI embeddings
- **Real-time Results**: Fast, responsive search with real-time filtering
- **Modern UI**: Clean, LeadPilot.ai-inspired interface built with Tailwind CSS
- **Scalable Architecture**: Built with Next.js 14 App Router and PostgreSQL

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: PostgreSQL with pgvector extension
- **Search**: Full-text search + Google AI embeddings
- **Styling**: Tailwind CSS, Lucide React icons

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+ with pgvector extension
- Google AI API key

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd leadpilot-ai
npm install
```

### 2. Database Setup

First, ensure you have PostgreSQL with pgvector extension installed:

```bash
# Install pgvector extension
# For Ubuntu/Debian:
sudo apt-get install postgresql-14-pgvector

# For macOS with Homebrew:
brew install pgvector
```

### 3. Environment Configuration

Create a `.env.local` file:

```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/leadpilot_ai

# Google AI API Key
GOOGLE_AI_API_KEY=your_google_ai_api_key_here

# Environment
NODE_ENV=development
```

### 4. Database Initialization

```bash
# Setup database schema and indexes
npm run db:setup

# Seed with sample data
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 🔧 API Endpoints

### Search Leads
```
GET /api/search?q=query&location=SF&skills=react,node&minExperience=3&sortBy=relevance
```

**Query Parameters:**
- `q`: Search query
- `location`: Location filter
- `skills`: Comma-separated skills
- `minExperience`/`maxExperience`: Experience range
- `role`: Job role/title
- `industry`: Industry filter
- `sortBy`: relevance, experience, location
- `hybrid`: true/false (enable semantic search)

### Create Lead Profile
```
POST /api/profiles
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "headline": "Senior Software Engineer",
  "summary": "Experienced developer...",
  "location": "San Francisco, CA",
  "experience": 5,
  "skills": ["React", "Node.js"],
  "currentRole": "Senior Engineer",
  "company": "Tech Corp",
  "industry": "Technology"
}
```

### Job Matching
```
POST /api/job-match
Content-Type: application/json

{
  "jobDescription": "We're looking for a React developer...",
  "useSemantic": true,
  "limit": 20
}
```

## 🧠 Search Features

### 1. Full-Text Search
- PostgreSQL full-text search with ranking
- Typo-tolerant search
- Multi-field search (name, headline, skills, etc.)

### 2. Semantic Search
- Google AI embeddings for semantic understanding
- Vector similarity search using pgvector
- Context-aware matching

### 3. Hybrid Search
- Combines full-text and semantic search
- Weighted ranking system
- Fallback to text search if embeddings fail

### 4. Advanced Filtering
- Location-based filtering
- Skill matching
- Experience range filtering
- Education filtering
- Role and industry filtering

## 📊 Database Schema

```sql
CREATE TABLE profiles (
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
  profile_embedding vector(768), -- Google AI embedding
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔍 Search Implementation

### Full-Text Search Index
```sql
CREATE INDEX profiles_fts_idx ON profiles 
USING gin(to_tsvector('english', 
  first_name || ' ' || last_name || ' ' || 
  headline || ' ' || COALESCE(summary, '') || ' ' ||
  current_role || ' ' || COALESCE(company, '') || ' ' ||
  COALESCE(industry, '') || ' ' || 
  array_to_string(skills, ' ')
));
```

### Vector Search Index
```sql
CREATE INDEX profiles_embedding_idx ON profiles 
USING ivfflat (profile_embedding vector_cosine_ops) 
WITH (lists = 100);
```

## 🎯 Usage Examples

### Basic Search
```javascript
// Search for React developers in San Francisco
const response = await fetch('/api/search?q=react&location=San Francisco');
```

### Advanced Filtering
```javascript
// Find senior engineers with 5+ years experience
const response = await fetch('/api/search?role=engineer&minExperience=5&sortBy=experience');
```

### Job Matching
```javascript
// Find profiles matching a job description
const response = await fetch('/api/job-match', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jobDescription: 'Senior React developer with TypeScript experience...',
    useSemantic: true
  })
});
```

## 🚀 Deployment

### Vercel Deployment
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Database Setup for Production
- Use a managed PostgreSQL service (e.g., Supabase, Neon)
- Ensure pgvector extension is enabled
- Set up proper connection pooling

## 🔧 Development

### Adding New Search Features
1. Extend the `SearchFilters` interface in `lib/database.ts`
2. Update the search query in `searchProfiles` function
3. Add UI components in `components/SearchBar.tsx`

### Customizing Embeddings
1. Modify the profile text generation in `lib/embeddings.ts`
2. Adjust embedding dimensions if using different models
3. Update database schema accordingly

## 📈 Performance Optimization

- **Indexing**: Proper database indexes for fast queries
- **Connection Pooling**: Efficient database connections
- **Caching**: Consider Redis for frequently accessed data
- **Pagination**: Implement cursor-based pagination for large datasets

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

---

Built with ❤️ using Next.js, PostgreSQL, and Google AI 