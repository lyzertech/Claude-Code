// Visual design tokens from agents-office
export const TOKENS = {
  cream: '#FDFFF8',
  ink: '#151414',
  grey: '#5A5A5A',
  hairline: 'rgba(21,20,20,0.12)'
};

// Department color palettes
// Each dept has: chip (accent), ink (text/borders), floor (background)
export const DEPTS = {
  emails: {
    name: 'Emails',
    chip: '#5ADEB7',
    ink: '#1E9070',
    floor: '#E9F6EF'
  },
  delivery: {
    name: 'Delivery',
    chip: '#8FD3F4',
    ink: '#2E86AB',
    floor: '#E6F4FB'
  },
  sales: {
    name: 'Sales',
    chip: '#EADC8F',
    ink: '#A08A1E',
    floor: '#F6F1DA'
  },
  marketing: {
    name: 'Marketing',
    chip: '#E69393',
    ink: '#C46060',
    floor: '#FAE9E7'
  },
  finance: {
    name: 'Finance',
    chip: '#98A5EF',
    ink: '#5B66CE',
    floor: '#EAEDFA'
  },
  operations: {
    name: 'Operations',
    chip: '#BFA2E3',
    ink: '#7449A9',
    floor: '#F2ECFA'
  },
  brain: {
    name: 'Brain',
    chip: '#D1DECD',
    ink: '#4C7A57',
    floor: '#E9EFE4'
  }
};

// Sample brain graph data with proper grouping
export const graphData = {
  nodes: [
    // Central hub nodes
    { id: 'core-1', x: 0, y: 0, links: 8, group: 'brain', label: 'Main' },
    { id: 'core-2', x: 0.3, y: 0.2, links: 6, group: 'brain', label: 'System' },
    { id: 'core-3', x: -0.3, y: -0.2, links: 5, group: 'brain', label: 'Process' },

    // Emails cluster
    { id: 'email-1', x: -0.6, y: 0.4, links: 4, group: 'emails', label: 'Task A1' },
    { id: 'email-2', x: -0.7, y: 0.1, links: 3, group: 'emails', label: 'Task A2' },
    { id: 'email-3', x: -0.5, y: 0.6, links: 3, group: 'emails', label: 'Task A3' },
    { id: 'email-4', x: -0.8, y: 0.3, links: 2, group: 'emails', label: 'Task A4' },

    // Marketing cluster
    { id: 'mkt-1', x: 0.6, y: -0.4, links: 4, group: 'marketing', label: 'Task B1' },
    { id: 'mkt-2', x: 0.7, y: -0.1, links: 3, group: 'marketing', label: 'Task B2' },
    { id: 'mkt-3', x: 0.5, y: -0.6, links: 3, group: 'marketing', label: 'Task B3' },
    { id: 'mkt-4', x: 0.8, y: -0.3, links: 2, group: 'marketing', label: 'Task B4' },

    // Connector nodes
    { id: 'conn-1', x: 0.2, y: 0.5, links: 2, group: 'brain', label: 'Link 1' },
    { id: 'conn-2', x: -0.2, y: -0.5, links: 2, group: 'brain', label: 'Link 2' },
    { id: 'conn-3', x: 0.4, y: 0.3, links: 2, group: 'brain', label: 'Link 3' },
    { id: 'conn-4', x: -0.4, y: -0.3, links: 2, group: 'brain', label: 'Link 4' }
  ],
  links: [
    // Core connections
    { source: 0, target: 1 },
    { source: 0, target: 2 },
    { source: 1, target: 2 },

    // Emails to core
    { source: 0, target: 3 },
    { source: 2, target: 4 },
    { source: 3, target: 4 },
    { source: 3, target: 5 },
    { source: 4, target: 6 },

    // Marketing to core
    { source: 0, target: 7 },
    { source: 1, target: 8 },
    { source: 7, target: 8 },
    { source: 7, target: 9 },
    { source: 8, target: 10 },

    // Connector links
    { source: 1, target: 11 },
    { source: 2, target: 12 },
    { source: 5, target: 11 },
    { source: 6, target: 12 },
    { source: 9, target: 13 },
    { source: 10, target: 14 },
    { source: 11, target: 7 },
    { source: 12, target: 3 }
  ]
};
