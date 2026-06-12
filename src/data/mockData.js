export const SLA_HOURS = { Critical: 4, High: 12, Medium: 24, Low: 48 };

export const MOCK_COMPANIES = [
  { id: 'C1', company_name: 'Acme Corp', contract_tier: 'Enterprise' },
  { id: 'C2', company_name: 'Globex Inc', contract_tier: 'Standard' }
];

export const MOCK_USERS = [
  { id: 'U1', name: 'Alice (Client)', role: 'Client', company_id: 'C1' },
  { id: 'U2', name: 'Bob (Junior Support)', role: 'Junior', company_id: null },
  { id: 'U3', name: 'Charlie (Admin/Senior)', role: 'Senior', company_id: null }
];

export const MOCK_TICKETS = [
  {
    id: 'TKT-1001',
    title: 'Production Database Locked',
    description: 'We cannot write any new records to the primary database.',
    category: 'Database',
    severity: 'Critical',
    status: 'In Progress',
    created_at: new Date(Date.now() - (2 * 60 * 60 * 1000)).toISOString(),
    assigned_to_user_id: 'U2',
    client_id: 'C1',
    is_escalated: false,
    logs: [
      { id: 1, text: 'Ticket created', timestamp: new Date(Date.now() - (2 * 60 * 60 * 1000)).toISOString() },
      { id: 2, text: 'Investigating lock patterns', timestamp: new Date(Date.now() - (1.5 * 60 * 60 * 1000)).toISOString() }
    ]
  },
  {
    id: 'TKT-1002',
    title: 'VPN Access Failing',
    description: 'Remote users cannot connect to the internal network.',
    category: 'Network',
    severity: 'High',
    status: 'Under Review',
    created_at: new Date(Date.now() - (1 * 60 * 60 * 1000)).toISOString(),
    assigned_to_user_id: 'U2',
    client_id: 'C2',
    is_escalated: false,
    logs: [{ id: 1, text: 'Ticket created', timestamp: new Date(Date.now() - (1 * 60 * 60 * 1000)).toISOString() }]
  },
  {
    id: 'TKT-1003',
    title: 'Update Billing Software',
    description: 'Need to patch the billing software to v4.5',
    category: 'Software',
    severity: 'Low',
    status: 'Submitted',
    created_at: new Date(Date.now() - (5 * 60 * 60 * 1000)).toISOString(),
    assigned_to_user_id: null,
    client_id: 'C1',
    is_escalated: false,
    logs: []
  }
];