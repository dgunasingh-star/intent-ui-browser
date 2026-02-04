/**
 * Mock Event Data
 *
 * Timeline events, interview history, and activity logs.
 * Used for Timeline component demonstrations.
 */

export interface InterviewEvent {
  id: string
  candidateId: string
  date: string
  title: string
  description?: string
  interviewer?: string
  status: 'completed' | 'scheduled' | 'cancelled'
  type: 'phone' | 'video' | 'onsite' | 'technical' | 'behavioral'
  feedback?: string
  score?: number
}

export interface ActivityEvent {
  id: string
  date: string
  title: string
  description?: string
  user?: string
  type: 'application' | 'status_change' | 'note' | 'email' | 'interview' | 'offer' | 'hire'
}

// Interview history for candidates
export const interviewHistory: InterviewEvent[] = [
  // Sarah Chen (c1) - Interview stage
  {
    id: 'int1',
    candidateId: 'c1',
    date: '2024-01-28T10:00:00',
    title: 'Application Received',
    description: 'Applied for Staff Engineer position',
    status: 'completed',
    type: 'phone',
  },
  {
    id: 'int2',
    candidateId: 'c1',
    date: '2024-01-30T14:00:00',
    title: 'Phone Screen',
    description: 'Initial conversation with recruiting',
    interviewer: 'Jane Smith (Recruiter)',
    status: 'completed',
    type: 'phone',
    score: 4,
    feedback: 'Strong communication, clear career goals',
  },
  {
    id: 'int3',
    candidateId: 'c1',
    date: '2024-02-02T11:00:00',
    title: 'Technical Interview',
    description: 'System design and coding assessment',
    interviewer: 'Mike Chen (Engineering Manager)',
    status: 'completed',
    type: 'technical',
    score: 5,
    feedback: 'Excellent system design skills, clean code',
  },
  {
    id: 'int4',
    candidateId: 'c1',
    date: '2024-02-05T15:00:00',
    title: 'Team Interview',
    description: 'Meet the team session',
    interviewer: 'Engineering Team',
    status: 'scheduled',
    type: 'onsite',
  },

  // Marcus Johnson (c2) - Offer stage
  {
    id: 'int5',
    candidateId: 'c2',
    date: '2024-01-26T09:00:00',
    title: 'Application Received',
    status: 'completed',
    type: 'phone',
  },
  {
    id: 'int6',
    candidateId: 'c2',
    date: '2024-01-28T10:00:00',
    title: 'Phone Screen',
    interviewer: 'Jane Smith (Recruiter)',
    status: 'completed',
    type: 'phone',
    score: 5,
  },
  {
    id: 'int7',
    candidateId: 'c2',
    date: '2024-01-31T14:00:00',
    title: 'Technical Interview',
    interviewer: 'David Lee (Staff Engineer)',
    status: 'completed',
    type: 'technical',
    score: 5,
    feedback: 'Outstanding technical depth',
  },
  {
    id: 'int8',
    candidateId: 'c2',
    date: '2024-02-03T10:00:00',
    title: 'Onsite Interview',
    description: 'Full day onsite with multiple rounds',
    status: 'completed',
    type: 'onsite',
    score: 5,
  },
  {
    id: 'int9',
    candidateId: 'c2',
    date: '2024-02-06T16:00:00',
    title: 'Offer Extended',
    description: 'Offer sent, awaiting response',
    status: 'completed',
    type: 'behavioral',
  },

  // David Kim (c4) - Interview stage
  {
    id: 'int10',
    candidateId: 'c4',
    date: '2024-01-25T08:00:00',
    title: 'Application Received',
    status: 'completed',
    type: 'phone',
  },
  {
    id: 'int11',
    candidateId: 'c4',
    date: '2024-01-29T13:00:00',
    title: 'Technical Screen',
    interviewer: 'Alex Wong (Senior Engineer)',
    status: 'completed',
    type: 'technical',
    score: 4,
  },
  {
    id: 'int12',
    candidateId: 'c4',
    date: '2024-02-04T11:00:00',
    title: 'System Design',
    interviewer: 'Mike Chen (Engineering Manager)',
    status: 'scheduled',
    type: 'technical',
  },
]

// Activity log for system-wide events
export const activityLog: ActivityEvent[] = [
  {
    id: 'act1',
    date: '2024-02-06T16:00:00',
    title: 'Offer sent to Marcus Johnson',
    type: 'offer',
    user: 'Jane Smith',
  },
  {
    id: 'act2',
    date: '2024-02-05T14:30:00',
    title: 'Interview scheduled',
    description: 'Team interview for Sarah Chen',
    type: 'interview',
    user: 'System',
  },
  {
    id: 'act3',
    date: '2024-02-04T11:00:00',
    title: 'New application received',
    description: 'Michael Brown applied for Senior Frontend Engineer',
    type: 'application',
  },
  {
    id: 'act4',
    date: '2024-02-03T15:00:00',
    title: 'Status changed',
    description: 'Emily Rodriguez moved to Screening',
    type: 'status_change',
    user: 'Jane Smith',
  },
  {
    id: 'act5',
    date: '2024-02-02T09:00:00',
    title: 'Note added',
    description: 'Interview feedback for Sarah Chen',
    type: 'note',
    user: 'Mike Chen',
  },
  {
    id: 'act6',
    date: '2024-01-31T10:00:00',
    title: 'Jennifer Lee hired',
    description: 'Accepted offer for Senior Data Engineer',
    type: 'hire',
    user: 'System',
  },
]

/**
 * Get interview history for a candidate
 */
export function getInterviewHistory(candidateId: string): InterviewEvent[] {
  return interviewHistory
    .filter(e => e.candidateId === candidateId)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

/**
 * Get recent activity
 */
export function getRecentActivity(limit?: number): ActivityEvent[] {
  const sorted = [...activityLog].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  return limit ? sorted.slice(0, limit) : sorted
}

export default { interviewHistory, activityLog, getInterviewHistory, getRecentActivity }
