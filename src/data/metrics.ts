/**
 * Hiring Metrics Data
 * Statistics and trends for the HR dashboard
 */

export const hiringMetrics = {
  totalCandidates: 100,
  byStatus: {
    applied: 30,
    screening: 25,
    interview: 20,
    offer: 10,
    hired: 10,
    rejected: 5,
  },
  averageTimeToHire: 28,
  offerAcceptanceRate: 85,
  sourceMix: {
    linkedin: 40,
    referral: 25,
    careers: 20,
    agencies: 10,
    other: 5,
  },
};

export const applicationTrends = [
  { week: 'Week 1', applications: 19, hires: 1 },
  { week: 'Week 2', applications: 15, hires: 2 },
  { week: 'Week 3', applications: 9, hires: 0 },
  { week: 'Week 4', applications: 17, hires: 1 },
  { week: 'Week 5', applications: 14, hires: 1 },
  { week: 'Week 6', applications: 16, hires: 1 },
  { week: 'Week 7', applications: 12, hires: 3 },
  { week: 'Week 8', applications: 17, hires: 2 },
];

export const skillDemand = [
  { skill: 'Python', candidates: 58, openRoles: 4 },
  { skill: 'Kubernetes', candidates: 33, openRoles: 6 },
  { skill: 'Agile', candidates: 26, openRoles: 8 },
  { skill: 'Git', candidates: 25, openRoles: 5 },
  { skill: 'Linux', candidates: 25, openRoles: 6 },
  { skill: 'CI/CD', candidates: 21, openRoles: 5 },
  { skill: 'Go', candidates: 20, openRoles: 8 },
  { skill: 'PyTorch', candidates: 20, openRoles: 8 },
  { skill: 'System Design', candidates: 17, openRoles: 2 },
  { skill: 'AWS', candidates: 15, openRoles: 8 },
  { skill: 'MLOps', candidates: 14, openRoles: 7 },
  { skill: 'Communication', candidates: 14, openRoles: 6 },
  { skill: 'Terraform', candidates: 13, openRoles: 4 },
  { skill: 'TypeScript', candidates: 12, openRoles: 2 },
  { skill: 'React', candidates: 12, openRoles: 8 },
];

export const pipelineMetrics = {
  avgTimeInScreening: 5,
  avgTimeInInterview: 14,
  avgTimeToOffer: 28,
  passRates: {
    screeningToInterview: 80,
    interviewToOffer: 50,
    offerAcceptance: 85,
  },
};

export const diversityMetrics = {
  genderDistribution: {
    male: 55,
    female: 42,
    nonBinary: 3,
  },
  locationDistribution: {
    'US - West Coast': 35,
    'US - East Coast': 25,
    'US - Other': 15,
    International: 25,
  },
  experienceDistribution: {
    'Junior (1-3 yrs)': 20,
    'Mid (4-7 yrs)': 40,
    'Senior (8-15 yrs)': 30,
    'Staff+ (15+ yrs)': 10,
  },
};

// Status distribution for PieChart
export const statusDistribution = Object.entries(hiringMetrics.byStatus).map(
  ([label, value]) => ({ label: label.charAt(0).toUpperCase() + label.slice(1), value })
);

// Source distribution for PieChart
export const sourceDistribution = Object.entries(hiringMetrics.sourceMix).map(
  ([label, value]) => ({ label: label.charAt(0).toUpperCase() + label.slice(1), value })
);

// Skill data for BarChart
export const topSkills = skillDemand.slice(0, 8).map(s => ({
  label: s.skill,
  value: s.candidates,
}));

// Application trends for LineChart
export const weeklyApplications = applicationTrends.map(t => ({
  x: t.week,
  y: t.applications,
}));

export const weeklyHires = applicationTrends.map(t => ({
  x: t.week,
  y: t.hires,
}));
