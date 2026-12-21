/**
 * The six capabilities, in the order a lead travels through them.
 * Titles and items: verbatim from the project brief (Section 03). Verbs are the journey stage.
 */
export type Capability = { id: string; title: string; verb: string; items: string[] };

export const CAPABILITIES: Capability[] = [
  {
    id: 'funnels',
    title: 'Funnel Development',
    verb: 'Capture',
    items: ['Landing pages', 'Lead capture forms', 'Surveys and quizzes', 'Score-based workflows', 'Conversion-focused websites'],
  },
  {
    id: 'crm',
    title: 'CRM & Lead Management',
    verb: 'Organize',
    items: ['Pipelines', 'Tags', 'Custom fields', 'Smart lists', 'Lead organization'],
  },
  {
    id: 'automation',
    title: 'Marketing Automation',
    verb: 'Nurture',
    items: ['GoHighLevel workflows', 'SMS and email automation', 'Lead nurturing', 'Pipeline automation', 'Contact segmentation'],
  },
  {
    id: 'ai',
    title: 'AI & Intelligent Systems',
    verb: 'Qualify',
    items: ['AI agents', 'Chatbots', 'Automated conversations', 'AI-assisted website development'],
  },
  {
    id: 'web',
    title: 'Web Development',
    verb: 'Deliver',
    items: ['Website creation', 'Replit AI', 'HTML, CSS and JavaScript', 'Shopify administration', 'DNS and hosting configuration'],
  },
  {
    id: 'creative',
    title: 'Creative Production',
    verb: 'Present',
    items: ['Canva', 'Photoshop', 'Graphic design', 'Video editing'],
  },
];
