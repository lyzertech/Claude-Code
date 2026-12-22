export interface MenuItem {
  id: string
  label: string
  path: string
}

export type ChildMenus = {
  [key: string]: MenuItem[]
}

// Child menu structure per route
export const CHILD_MENUS: ChildMenus = {
  activity: [
    { id: 'all', label: 'All Activity', path: '/activity' },
    { id: 'transfers', label: 'Transfers', path: '/activity/transfers' },
    { id: 'payments', label: 'Payments', path: '/activity/payments' },
  ],
  manage: [
    { id: 'cards', label: 'Cards', path: '/manage' },
    { id: 'wallets', label: 'Wallets', path: '/manage/wallets' },
    { id: 'limits', label: 'Limits', path: '/manage/limits' },
  ],
  program: [
    { id: 'rewards', label: 'Rewards', path: '/program' },
    { id: 'benefits', label: 'Benefits', path: '/program/benefits' },
    { id: 'referrals', label: 'Referrals', path: '/program/referrals' },
  ],
  account: [
    { id: 'profile', label: 'Profile', path: '/account' },
    { id: 'security', label: 'Security', path: '/account/security' },
    { id: 'sessions', label: 'Sessions', path: '/account/sessions' },
  ],
  reports: [
    { id: 'overview', label: 'Overview', path: '/reports' },
    { id: 'analytics', label: 'Analytics', path: '/reports/analytics' },
    { id: 'export', label: 'Export', path: '/reports/export' },
  ],
  schedule: [
    { id: 'calendar', label: 'Calendar', path: '/schedule' },
    { id: 'upcoming', label: 'Upcoming', path: '/schedule/upcoming' },
    { id: 'recurring', label: 'Recurring', path: '/schedule/recurring' },
  ],
  messages: [
    { id: 'inbox', label: 'Inbox', path: '/messages' },
    { id: 'sent', label: 'Sent', path: '/messages/sent' },
    { id: 'archived', label: 'Archived', path: '/messages/archived' },
  ],
  invoices: [
    { id: 'all', label: 'All Invoices', path: '/invoices' },
    { id: 'pending', label: 'Pending', path: '/invoices/pending' },
    { id: 'paid', label: 'Paid', path: '/invoices/paid' },
    { id: 'overdue', label: 'Overdue', path: '/invoices/overdue' },
  ],
  contacts: [
    { id: 'all', label: 'All Contacts', path: '/contacts' },
    { id: 'recent', label: 'Recent', path: '/contacts/recent' },
    { id: 'favorites', label: 'Favorites', path: '/contacts/favorites' },
  ],
  savings: [
    { id: 'goals', label: 'Goals', path: '/savings' },
    { id: 'autosave', label: 'Auto-save', path: '/savings/autosave' },
    { id: 'history', label: 'History', path: '/savings/history' },
  ],
  settings: [
    { id: 'general', label: 'General', path: '/settings' },
    {
      id: 'notifications',
      label: 'Notifications',
      path: '/settings/notifications',
    },
    { id: 'privacy', label: 'Privacy', path: '/settings/privacy' },
  ],
  monitoring: [
    { id: 'overview', label: 'Overview', path: '/monitoring' },
    { id: 'asset', label: 'Asset Management', path: '/monitoring/asset' },
    { id: 'analysis', label: 'Analysis', path: '/monitoring/analysis' },
    { id: 'report', label: 'Report Analytics', path: '/monitoring/report' },
    { id: 'data', label: 'Data Management', path: '/monitoring/data' },
    { id: 'admin', label: 'Admin', path: '/monitoring/admin' },
  ],
  vehicle: [
    { id: 'fleet', label: 'Fleet', path: '/vehicle' },
    { id: 'tracking', label: 'Live Tracking', path: '/vehicle/tracking' },
    { id: 'maintenance', label: 'Maintenance', path: '/vehicle/maintenance' },
    { id: 'fuel', label: 'Fuel Usage', path: '/vehicle/fuel' },
  ],
  finance: [
    { id: 'overview', label: 'Overview', path: '/finance' },
    { id: 'bank', label: 'Bank and Account', path: '/finance/bank' },
    { id: 'transaction', label: 'Transaction', path: '/finance/transaction' },
    { id: 'reports', label: 'Reports', path: '/finance/reports' },
  ],
  crm: [
    { id: 'overview', label: 'Overview', path: '/crm' },
    { id: 'customers', label: 'Customers', path: '/crm/customers' },
    { id: 'visits', label: 'Visits', path: '/crm/visits' },
    { id: 'quotations', label: 'Quotations', path: '/crm/quotations' },
    { id: 'invoices', label: 'Invoices', path: '/crm/invoices' },
    { id: 'payments', label: 'Payments', path: '/crm/payments' },
    { id: 'reports', label: 'Reports', path: '/crm/reports' },
    { id: 'settings', label: 'Settings', path: '/crm/settings' },
  ],
  design: [
    { id: 'overview', label: 'Overview', path: '/design' },
    { id: 'table', label: 'Table', path: '/design/table' },
    { id: 'chart', label: 'Chart', path: '/design/chart' },
    { id: 'reports', label: 'Reports', path: '/design/reports' },
  ],
  chat: [{ id: 'overview', label: 'Chat', path: '/chat' }],
  products: [
    { id: 'overview', label: 'Overview', path: '/products' },
    { id: 'catalog', label: 'Catalog', path: '/products/catalog' },
    { id: 'categories', label: 'Categories', path: '/products/categories' },
    { id: 'inventory', label: 'Inventory', path: '/products/inventory' },
    { id: 'orders', label: 'Orders', path: '/products/orders' },
    { id: 'analytics', label: 'Analytics', path: '/products/analytics' },
  ],
  office: [
    { id: 'overview', label: 'Overview', path: '/office' },
    { id: 'products', label: 'Products', path: '/office/products' },
    { id: 'visit', label: 'Visit', path: '/office/visit' },
    { id: 'quotation', label: 'Quotation', path: '/office/quotation' },
    { id: 'report', label: 'Report', path: '/office/report' },
  ],
}
