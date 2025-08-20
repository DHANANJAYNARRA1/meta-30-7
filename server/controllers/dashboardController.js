// server/controllers/dashboardController.js

// Knowledge Investor Dashboard Stats
export const getKnowledgeInvestorStats = (req, res) => {
  try {
    // Check if user is a Knowledge Investor
    if (req.user.userType !== 'Knowledge Investor') {
      return res.status(403).json({ message: 'Access denied. Not a Knowledge Investor.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = [
      { title: "Knowledge Contributions", value: "28", change: "+5 this month" },
      { title: "Mentorship Hours", value: "42", change: "12 scheduled" },
      { title: "Insights Shared", value: "15", change: "+3 this week" },
      { title: "Impact Score", value: "87", change: "Top 10%" },
    ];

    res.json({ data });
  } catch (error) {
    console.error('Error fetching knowledge investor stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mentor Dashboard Stats
export const getMentorStats = (req, res) => {
  try {
    // Check if user is a Mentor
    if (req.user.userType !== 'Mentor') {
      return res.status(403).json({ message: 'Access denied. Not a Mentor.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = {
      activeMentees: 12,
      menteeChange: "+3 this month",
      upcomingSessions: 5,
      nextSession: "Next: Tomorrow, 2PM",
      hoursMentored: 48,
      hoursChange: "+8 this week",
      satisfactionRate: 94,
      satisfactionDetails: "Based on 26 reviews"
    };

    res.json(data);
  } catch (error) {
    console.error('Error fetching mentor stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Organization Dashboard Stats
export const getOrganizationStats = (req, res) => {
  try {
    // Check if user is an Organization
    if (req.user.userType !== 'Organization') {
      return res.status(403).json({ message: 'Access denied. Not an Organization.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = {
      totalMembers: 42,
      memberChange: "+3 this month",
      activeProjects: 7,
      projectStatus: "2 launching soon",
      resourcesShared: 156,
      resourceChange: "+12 this week",
      engagementRate: 78,
      engagementStatus: "Above average"
    };

    res.json(data);
  } catch (error) {
    console.error('Error fetching organization stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Super Admin Knowledge Investor Dashboard Stats
export const getSuperAdminKnowledgeInvestorStats = (req, res) => {
  try {
    // Check if user is a Super Admin
    if (req.user.userType !== 'SuperAdmin') {
      return res.status(403).json({ message: 'Access denied. Not a Super Admin.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = {
      totalMentors: 24,
      newMentors: 5,
      activeSessions: 18,
      knowledgeHours: 156
    };

    res.json(data);
  } catch (error) {
    console.error('Error fetching super admin knowledge investor stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Finance Investor Dashboard Stats
export const getFinanceInvestorStats = (req, res) => {
  try {
    // Check if user is a Finance Investor
    if (req.user.userType !== 'Finance Investor') {
      return res.status(403).json({ message: 'Access denied. Not a Finance Investor.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = {
      totalInvestments: 12,
      activeInvestments: 5,
      totalAmount: "£250,000",
      portfolioPerformance: "+8.5%"
    };

    res.json(data);
  } catch (error) {
    console.error('Error fetching finance investor stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Super Admin Finance Investor Dashboard Stats
export const getSuperAdminFinanceInvestorStats = (req, res) => {
  try {
    // Check if user is a Super Admin
    if (req.user.userType !== 'SuperAdmin') {
      return res.status(403).json({ message: 'Access denied. Not a Super Admin.' });
    }

    // In a real application, you would fetch this data from your database
    // For now, we'll return mock data
    const data = {
      totalInvestors: 18,
      newInvestors: 2,
      activeInvestments: 7,
      totalFunding: '£2.4M'
    };

    res.json(data);
  } catch (error) {
    console.error('Error fetching super admin finance investor stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get Startup Matches
export const getStartupMatches = (req, res) => {
  try {
    // Mock data for startups
    const startups = [
      { id: '1', name: 'TechNova', industry: 'Technology', stage: 'Series A', matchScore: 85 },
      { id: '2', name: 'GreenFuture', industry: 'Renewable Energy', stage: 'Seed', matchScore: 78 },
      { id: '3', name: 'HealthBridge', industry: 'Healthcare', stage: 'Series B', matchScore: 92 },
    ];

    res.json({ startups });
  } catch (error) {
    console.error('Error fetching startup matches:', error);
    res.status(500).json({ message: 'Server error' });
  }
};