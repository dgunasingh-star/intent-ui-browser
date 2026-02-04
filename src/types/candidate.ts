export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string;
  location: string;
  remote: boolean | 'hybrid';

  currentRole: string;
  currentCompany: string;
  yearsExperience: number;
  managementYears: number | null;

  summary: string;

  status: 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';
  appliedDate: string;
  appliedRole: string;

  skills: string[];

  scores: {
    technical: number;
    communication: number;
    culturalFit: number;
    softSkills: number;
    dei: number;
    overall: number;
  };

  education: {
    degree: string;
    field: string;
    school: string;
    year: number;
  };

  experience: {
    company: string;
    role: string;
    startDate: string;
    endDate: string;
    description: string;
    highlights: string[];
  }[];

  interviewHistory: {
    id: string;
    date: string;
    type: string;
    interviewer: string;
    status: 'completed' | 'scheduled' | 'cancelled';
    rating: number | null;
    notes: string;
  }[];

  activityLog: {
    id: string;
    date: string;
    action: string;
    actor: string;
    notes?: string;
  }[];

  salary: {
    expected: string;
    currency: string;
  };

  availability: string;

  links: {
    linkedin: string;
    github: string | null;
    portfolio: string | null;
  };

  tags: string[];

  referredBy: string | null;

  notes: string;
}

export type CandidateStatus = Candidate['status'];

export type InterviewType =
  | 'Phone Screen'
  | 'Technical'
  | 'System Design'
  | 'Behavioral'
  | 'Onsite'
  | 'Hiring Manager';

export type InterviewStatus = 'completed' | 'scheduled' | 'cancelled';
