// Pages in the navbar. They show a short notice until each one is built.
export const pages = [
  { path: 'when-to-visit', label: 'When to visit', text: 'This page will show the best places to go in each month.' },
  { path: 'plan-a-trip', label: 'Plan a trip', text: 'This page will help you put your route and travel days together.' },
  { path: 'travel-tips', label: 'Travel tips', text: 'This page will cover visas, transport, money and staying safe.' },
];

export type Page = (typeof pages)[number];
