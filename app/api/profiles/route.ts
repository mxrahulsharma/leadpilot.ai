import { NextRequest, NextResponse } from 'next/server';
import { createProfile, Profile } from '@/lib/database';
import { generateProfileEmbedding } from '@/lib/embeddings';

// Fallback data for when database is not available
const fallbackProfiles = [
  {
    id: '1',
    firstName: 'Sarah',
    lastName: 'Johnson',
    headline: 'Senior Software Engineer',
    summary: 'Passionate full-stack developer with 8 years of experience building scalable web applications.',
    location: 'San Francisco, CA',
    experience: 8,
    education: ['Stanford University - Computer Science'],
    skills: ['React', 'Node.js', 'TypeScript', 'AWS'],
    currentRole: 'Senior Software Engineer',
    company: 'Google',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '2',
    firstName: 'Michael',
    lastName: 'Chen',
    headline: 'Product Manager',
    summary: 'Strategic product leader with 6 years of experience in B2B SaaS.',
    location: 'New York, NY',
    experience: 6,
    education: ['Harvard Business School - MBA'],
    skills: ['Product Strategy', 'User Research', 'Data Analysis'],
    currentRole: 'Senior Product Manager',
    company: 'Microsoft',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '3',
    firstName: 'Emily',
    lastName: 'Rodriguez',
    headline: 'Data Scientist',
    summary: 'Data scientist specializing in machine learning and predictive analytics.',
    location: 'Austin, TX',
    experience: 5,
    education: ['University of Texas - Statistics'],
    skills: ['Python', 'R', 'Machine Learning', 'TensorFlow'],
    currentRole: 'Data Scientist',
    company: 'Netflix',
    industry: 'Entertainment',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '4',
    firstName: 'Daniel',
    lastName: 'Kim',
    headline: 'UX Designer',
    summary: 'Creative UX designer with a focus on mobile-first design and accessibility.',
    location: 'Seattle, WA',
    experience: 4,
    education: ['Rhode Island School of Design - Graphic Design'],
    skills: ['Figma', 'Sketch', 'User Research', 'Accessibility'],
    currentRole: 'UX Designer',
    company: 'Amazon',
    industry: 'E-commerce',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '5',
    firstName: 'Priya',
    lastName: 'Singh',
    headline: 'Cloud Solutions Architect',
    summary: 'AWS-certified architect designing enterprise-grade cloud infrastructure.',
    location: 'Bangalore, India',
    experience: 7,
    education: ['IIT Delhi - Computer Engineering'],
    skills: ['AWS', 'Terraform', 'Kubernetes', 'DevOps'],
    currentRole: 'Cloud Solutions Architect',
    company: 'Infosys',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '6',
    firstName: 'Carlos',
    lastName: 'Martinez',
    headline: 'Marketing Specialist',
    summary: 'Experienced marketer with a strong background in digital campaigns and SEO.',
    location: 'Miami, FL',
    experience: 5,
    education: ['University of Florida - Marketing'],
    skills: ['SEO', 'Google Ads', 'Email Marketing', 'Content Strategy'],
    currentRole: 'Marketing Manager',
    company: 'Spotify',
    industry: 'Entertainment',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '7',
    firstName: 'Aisha',
    lastName: 'Mohamed',
    headline: 'AI Researcher',
    summary: 'Focused on NLP and generative AI applications in healthcare.',
    location: 'Toronto, Canada',
    experience: 3,
    education: ['University of Toronto - AI and Robotics'],
    skills: ['NLP', 'PyTorch', 'BERT', 'Deep Learning'],
    currentRole: 'AI Researcher',
    company: 'Meta',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '8',
    firstName: 'Liam',
    lastName: 'O\'Connor',
    headline: 'Cybersecurity Analyst',
    summary: 'Protecting enterprise systems from threats using advanced threat intelligence.',
    location: 'Boston, MA',
    experience: 6,
    education: ['MIT - Information Security'],
    skills: ['Cybersecurity', 'SIEM', 'Penetration Testing', 'Threat Modeling'],
    currentRole: 'Security Analyst',
    company: 'IBM',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '9',
    firstName: 'Jasmine',
    lastName: 'Patel',
    headline: 'Machine Learning Engineer',
    summary: 'Applied ML engineer with production experience in recommendation systems.',
    location: 'Chicago, IL',
    experience: 4,
    education: ['UIUC - Computer Science'],
    skills: ['Scikit-Learn', 'Recommendation Systems', 'ML Pipelines'],
    currentRole: 'ML Engineer',
    company: 'Spotify',
    industry: 'Entertainment',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '10',
    firstName: 'David',
    lastName: 'Lee',
    headline: 'DevOps Engineer',
    summary: 'CI/CD automation specialist and cloud-native DevOps engineer.',
    location: 'Denver, CO',
    experience: 5,
    education: ['Colorado State University - Computer Science'],
    skills: ['CI/CD', 'Docker', 'Jenkins', 'Kubernetes'],
    currentRole: 'DevOps Engineer',
    company: 'Salesforce',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '11',
    firstName: 'Fatima',
    lastName: 'Khan',
    headline: 'Backend Developer',
    summary: 'Node.js backend engineer with focus on scalable APIs and microservices.',
    location: 'London, UK',
    experience: 4,
    education: ['University of Oxford - Software Engineering'],
    skills: ['Node.js', 'Express', 'MongoDB', 'Microservices'],
    currentRole: 'Backend Developer',
    company: 'Deliveroo',
    industry: 'Food Tech',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '12',
    firstName: 'Alex',
    lastName: 'Nguyen',
    headline: 'Frontend Developer',
    summary: 'Frontend engineer crafting performant and accessible UI in React.',
    location: 'Los Angeles, CA',
    experience: 3,
    education: ['UCLA - Computer Science'],
    skills: ['React', 'Tailwind CSS', 'Next.js', 'TypeScript'],
    currentRole: 'Frontend Developer',
    company: 'Snapchat',
    industry: 'Social Media',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '13',
    firstName: 'Noah',
    lastName: 'Brown',
    headline: 'Business Analyst',
    summary: 'Skilled in bridging business goals with technical execution through data.',
    location: 'Atlanta, GA',
    experience: 5,
    education: ['Georgia Tech - Business Analytics'],
    skills: ['SQL', 'Excel', 'Power BI', 'Requirement Analysis'],
    currentRole: 'Business Analyst',
    company: 'Coca-Cola',
    industry: 'Beverages',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '14',
    firstName: 'Isabella',
    lastName: 'Garcia',
    headline: 'HR Manager',
    summary: 'HR professional with deep knowledge in employee engagement and retention.',
    location: 'Houston, TX',
    experience: 7,
    education: ['University of Houston - HR Management'],
    skills: ['Recruiting', 'Conflict Resolution', 'HRIS'],
    currentRole: 'HR Manager',
    company: 'Dell',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '15',
    firstName: 'Ethan',
    lastName: 'Wang',
    headline: 'Mobile App Developer',
    summary: 'Experienced mobile app developer with a strong grasp of cross-platform tools.',
    location: 'San Diego, CA',
    experience: 4,
    education: ['UCSD - Mobile Computing'],
    skills: ['Flutter', 'React Native', 'Dart', 'iOS'],
    currentRole: 'App Developer',
    company: 'TikTok',
    industry: 'Entertainment',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '16',
    firstName: 'Sofia',
    lastName: 'Lopez',
    headline: 'Financial Analyst',
    summary: 'Analyzes financial data to drive better investment and budgeting decisions.',
    location: 'Madrid, Spain',
    experience: 5,
    education: ['IE Business School - Finance'],
    skills: ['Excel', 'Financial Modeling', 'Budgeting'],
    currentRole: 'Finance Analyst',
    company: 'Santander',
    industry: 'Banking',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '17',
    firstName: 'Arjun',
    lastName: 'Mehta',
    headline: 'AI Ethics Consultant',
    summary: 'Works on building fair, transparent, and ethical AI systems.',
    location: 'Delhi, India',
    experience: 4,
    education: ['IIT Bombay - Ethics in AI'],
    skills: ['AI Fairness', 'Bias Detection', 'Policy'],
    currentRole: 'AI Consultant',
    company: 'Tata Consultancy Services',
    industry: 'Technology',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '18',
    firstName: 'Yuki',
    lastName: 'Tanaka',
    headline: 'Robotics Engineer',
    summary: 'Robotics engineer developing next-gen autonomous systems.',
    location: 'Tokyo, Japan',
    experience: 6,
    education: ['University of Tokyo - Robotics'],
    skills: ['ROS', 'Embedded Systems', 'C++', 'SLAM'],
    currentRole: 'Robotics Engineer',
    company: 'Toyota Research Institute',
    industry: 'Automotive',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '19',
    firstName: 'Nina',
    lastName: 'Kowalski',
    headline: 'Data Engineer',
    summary: 'Building reliable data pipelines and warehouses for enterprise-scale apps.',
    location: 'Berlin, Germany',
    experience: 5,
    education: ['TU Berlin - Data Engineering'],
    skills: ['Apache Spark', 'SQL', 'ETL', 'Airflow'],
    currentRole: 'Data Engineer',
    company: 'Zalando',
    industry: 'E-commerce',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: '20',
    firstName: 'Omar',
    lastName: 'Ali',
    headline: 'Blockchain Developer',
    summary: 'Developer focused on building decentralized apps and smart contracts.',
    location: 'Dubai, UAE',
    experience: 4,
    education: ['NYU Abu Dhabi - Blockchain Technology'],
    skills: ['Solidity', 'Ethereum', 'Web3.js', 'Smart Contracts'],
    currentRole: 'Blockchain Developer',
    company: 'Binance',
    industry: 'Crypto/Finance',
    createdAt: new Date(),
    updatedAt: new Date()
  }
  
];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'headline', 'location', 'experience'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { success: false, error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }
    
    try {
      // Try to generate embedding and create profile in database
      const profileData = {
        firstName: body.firstName,
        lastName: body.lastName,
        headline: body.headline,
        summary: body.summary || '',
        location: body.location,
        experience: body.experience,
        education: body.education || [],
        skills: body.skills || [],
        currentRole: body.currentRole || '',
        company: body.company || '',
        industry: body.industry || '',
      };
      
      const embedding = await generateProfileEmbedding(profileData as Profile);
      
      // Create profile with embedding
      const profile = await createProfile({
        ...profileData,
        profileEmbedding: embedding,
      } as Omit<Profile, 'id' | 'createdAt' | 'updatedAt'>);
      
      return NextResponse.json({
        success: true,
        data: profile,
      });
    } catch (dbError) {
      console.log('Database not available, returning success without saving:', dbError);
      
      // Return success but don't actually save (for demo purposes)
      const mockProfile = {
        id: Date.now().toString(),
        firstName: body.firstName,
        lastName: body.lastName,
        headline: body.headline,
        summary: body.summary || '',
        location: body.location,
        experience: body.experience,
        education: body.education || [],
        skills: body.skills || [],
        currentRole: body.currentRole || '',
        company: body.company || '',
        industry: body.industry || '',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      return NextResponse.json({
        success: true,
        data: mockProfile,
        message: 'Profile created (demo mode - not saved to database)'
      });
    }
    
  } catch (error) {
    console.error('Profile creation error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create profile' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50;
    
    try {
      // Try to get profiles from database
      const { pool } = await import('@/lib/database');
      const client = await pool.connect();
      
      try {
        const result = await client.query(`
          SELECT * FROM profiles 
          ORDER BY created_at DESC 
          LIMIT $1
        `, [limit]);
        
        const profiles = result.rows.map((row: any) => ({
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
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));
        
        return NextResponse.json({
          success: true,
          data: profiles,
          count: profiles.length,
        });
      } finally {
        client.release();
      }
    } catch (dbError) {
      console.log('Database not available, using fallback data:', dbError);
      
      // Return fallback data
      const profiles = fallbackProfiles.slice(0, limit);
      
      return NextResponse.json({
        success: true,
        data: profiles,
        count: profiles.length,
        usingFallback: true,
      });
    }
    
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch profiles' },
      { status: 500 }
    );
  }
} 