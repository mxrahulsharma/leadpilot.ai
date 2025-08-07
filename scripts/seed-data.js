const { Pool } = require('pg');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || 'AIzaSyBiNqIoac5K3A-qARctWax5LxP8g-Et91k');

// Sample profiles data
const sampleProfiles = [
  {
    firstName: 'Sarah',
    lastName: 'Johnson',
    headline: 'Senior Software Engineer',
    summary: 'Passionate full-stack developer with 8 years of experience building scalable web applications. Expert in React, Node.js, and cloud technologies.',
    location: 'San Francisco, CA',
    experience: 8,
    education: ['Stanford University - Computer Science', 'MIT - Software Engineering'],
    skills: ['React', 'Node.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Docker'],
    currentRole: 'Senior Software Engineer',
    company: 'Google',
    industry: 'Technology'
  },
  {
    firstName: 'Michael',
    lastName: 'Chen',
    headline: 'Product Manager',
    summary: 'Strategic product leader with 6 years of experience in B2B SaaS. Proven track record of launching successful products and leading cross-functional teams.',
    location: 'New York, NY',
    experience: 6,
    education: ['Harvard Business School - MBA', 'UC Berkeley - Engineering'],
    skills: ['Product Strategy', 'User Research', 'Data Analysis', 'Agile', 'SQL', 'Figma'],
    currentRole: 'Senior Product Manager',
    company: 'Microsoft',
    industry: 'Technology'
  },
  {
    firstName: 'Emily',
    lastName: 'Rodriguez',
    headline: 'Data Scientist',
    summary: 'Data scientist specializing in machine learning and predictive analytics. Experience in Python, R, and big data technologies.',
    location: 'Austin, TX',
    experience: 5,
    education: ['University of Texas - Statistics', 'Georgia Tech - Data Science'],
    skills: ['Python', 'R', 'Machine Learning', 'TensorFlow', 'SQL', 'Tableau'],
    currentRole: 'Data Scientist',
    company: 'Netflix',
    industry: 'Entertainment'
  },
  {
    firstName: 'David',
    lastName: 'Kim',
    headline: 'UX Designer',
    summary: 'Creative UX designer focused on creating intuitive and beautiful user experiences. Expert in user research, prototyping, and design systems.',
    location: 'Seattle, WA',
    experience: 7,
    education: ['Parsons School of Design', 'University of Washington - Design'],
    skills: ['Figma', 'Sketch', 'User Research', 'Prototyping', 'Design Systems', 'Adobe Creative Suite'],
    currentRole: 'Senior UX Designer',
    company: 'Amazon',
    industry: 'Technology'
  },
  {
    firstName: 'Lisa',
    lastName: 'Thompson',
    headline: 'Marketing Director',
    summary: 'Results-driven marketing professional with expertise in digital marketing, brand strategy, and growth marketing.',
    location: 'Los Angeles, CA',
    experience: 10,
    education: ['UCLA - Marketing', 'USC - Business Administration'],
    skills: ['Digital Marketing', 'Brand Strategy', 'Google Analytics', 'Facebook Ads', 'Email Marketing', 'SEO'],
    currentRole: 'Marketing Director',
    company: 'Nike',
    industry: 'Retail'
  },
  {
    firstName: 'James',
    lastName: 'Wilson',
    headline: 'DevOps Engineer',
    summary: 'DevOps engineer with strong background in infrastructure automation, CI/CD pipelines, and cloud architecture.',
    location: 'Denver, CO',
    experience: 6,
    education: ['Colorado State University - Computer Science'],
    skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Jenkins', 'Linux'],
    currentRole: 'DevOps Engineer',
    company: 'Spotify',
    industry: 'Technology'
  },
  {
    firstName: 'Maria',
    lastName: 'Garcia',
    headline: 'Sales Manager',
    summary: 'Experienced sales leader with proven track record of building high-performing teams and exceeding revenue targets.',
    location: 'Chicago, IL',
    experience: 9,
    education: ['Northwestern University - Business', 'DePaul University - Sales Management'],
    skills: ['Sales Management', 'CRM', 'Lead Generation', 'Negotiation', 'Team Leadership', 'Salesforce'],
    currentRole: 'Sales Manager',
    company: 'Salesforce',
    industry: 'Technology'
  },
  {
    firstName: 'Alex',
    lastName: 'Brown',
    headline: 'Frontend Developer',
    summary: 'Frontend specialist with expertise in modern JavaScript frameworks and creating responsive, accessible web applications.',
    location: 'Portland, OR',
    experience: 4,
    education: ['Portland State University - Computer Science'],
    skills: ['JavaScript', 'React', 'Vue.js', 'CSS', 'HTML', 'Web Accessibility'],
    currentRole: 'Frontend Developer',
    company: 'Adobe',
    industry: 'Technology'
  },
  {
    firstName: 'Rachel',
    lastName: 'Davis',
    headline: 'HR Manager',
    summary: 'Human resources professional with expertise in talent acquisition, employee relations, and organizational development.',
    location: 'Boston, MA',
    experience: 8,
    education: ['Boston University - Human Resources', 'Northeastern University - Organizational Psychology'],
    skills: ['Talent Acquisition', 'Employee Relations', 'HRIS', 'Performance Management', 'Benefits Administration', 'Workday'],
    currentRole: 'HR Manager',
    company: 'HubSpot',
    industry: 'Technology'
  },
  {
    firstName: 'Tom',
    lastName: 'Anderson',
    headline: 'Backend Engineer',
    summary: 'Backend engineer specializing in scalable architecture, API development, and database design.',
    location: 'Atlanta, GA',
    experience: 7,
    education: ['Georgia Tech - Computer Engineering'],
    skills: ['Java', 'Spring Boot', 'Microservices', 'PostgreSQL', 'Redis', 'Kafka'],
    currentRole: 'Backend Engineer',
    company: 'Coca-Cola',
    industry: 'Consumer Goods'
  }
];

async function generateEmbedding(profile) {
  try {
    const profileText = `
      ${profile.firstName} ${profile.lastName}
      ${profile.headline}
      ${profile.summary}
      ${profile.currentRole} at ${profile.company}
      ${profile.industry}
      ${profile.location}
      ${profile.experience} years of experience
      Skills: ${profile.skills.join(', ')}
      Education: ${profile.education.join(', ')}
    `.trim();

    const embeddingModel = genAI.getGenerativeModel({ model: 'embedding-001' });
    const result = await embeddingModel.embedContent(profileText);
    const embedding = await result.embedding;

    return embedding.values;
  } catch (error) {
    console.error('Error generating embedding:', error);
    return null;
  }
}

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Seeding database with sample profiles...');
    
    for (const profile of sampleProfiles) {
      console.log(`Creating profile for ${profile.firstName} ${profile.lastName}...`);
      
      const embedding = await generateEmbedding(profile);
      
      await client.query(`
        INSERT INTO profiles (
          first_name, last_name, headline, summary, location, experience,
          education, skills, current_role, company, industry, profile_embedding
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      `, [
        profile.firstName,
        profile.lastName,
        profile.headline,
        profile.summary,
        profile.location,
        profile.experience,
        profile.education,
        profile.skills,
        profile.currentRole,
        profile.company,
        profile.industry,
        embedding
      ]);
      
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log('Database seeded successfully!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDatabase().catch(console.error); 