export const kpiData = [
  { 
    id: 1, 
    title: 'Réclamations Actives', 
    value: '42', 
    change: '+8%', 
    changeType: 'increase', 
    icon: 'active',
    isPremiumMode: true
  },
  { 
    id: 2, 
    title: 'Résolues', 
    value: '56', 
    change: '+10%', 
    changeType: 'increase', 
    icon: 'resolved',
    isPremiumMode: true 
  },
  { 
    id: 3, 
    title: 'Taux de Résolution', 
    value: '87%', 
    change: '+5%', 
    changeType: 'increase', 
    icon: 'avgTime',
    isPremiumMode: true 
  }
];

export const complaintsData = [
  {
    id: 'REC-001',
    client: { name: 'Karim Benzema', avatar: '/src/assets/apple.png' },
    subject: 'Issue with online banking access',
    status: 'Pending',
    date: '2024-07-28',
  },
  {
    id: 'REC-002',
    client: { name: 'Amine Harit', avatar: '/src/assets/google.png' },
    subject: 'Incorrect transaction fee charged',
    status: 'In Progress',
    date: '2024-07-27',
  },
  {
    id: 'REC-003',
    client: { name: 'Zinedine Zidane', avatar: '/src/assets/facebook.png' },
    subject: 'Credit card not delivered',
    status: 'Resolved',
    date: '2024-07-26',
  },
  {
    id: 'REC-004',
    client: { name: 'Achraf Hakimi', avatar: '/src/assets/cih_logo.png' },
    subject: 'Mobile app crashing on launch',
    status: 'Pending',
    date: '2024-07-25',
  },
];

export const analyticsData = {
  complaintTypes: {
    labels: ['Technical', 'Billing', 'Service', 'Other'],
    datasets: [
      {
        label: 'Number of Complaints',
        data: [12, 19, 3, 5],
        backgroundColor: '#004B87',
      },
    ],
  },
  statusDistribution: {
    labels: ['Pending', 'In Progress', 'Resolved'],
    datasets: [
      {
        label: 'Status Distribution',
        data: [34, 25, 56],
        backgroundColor: ['#FF6200', '#004B87', '#F3F6F9'],
      },
    ],
  },
};

export const activityLogData = [
  { id: 1, user: 'Agent Karim', action: 'resolved complaint #REC-003', time: '2 hours ago' },
  { id: 2, user: 'System', action: 'assigned complaint #REC-004 to Agent Fatima', time: '5 hours ago' },
  { id: 3, user: 'Client', action: 'submitted a new complaint #REC-004', time: '1 day ago' },
]; 