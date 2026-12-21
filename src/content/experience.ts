/**
 * Employment history exactly as given in the project brief (Section 06).
 * Open with Lawrence (see docs/PLAN.md, open questions):
 *  - resume says Outsourced Doers started Sept 2024; brief says Nov 2024 (brief used here)
 *  - resume title for Jacinto & Lirio is "E-Commerce Intern"; brief says "Website Admin Intern" (brief used here)
 *  - `points` are the bullets from Lawrence's existing portfolio site (Portfolio repo, index.html), trimmed.
 */
export type Role = {
  company: string;
  title: string;
  start: string;
  end: string;
  year: string;
  points: string[];
};

export const EXPERIENCE: Role[] = [
  {
    company: 'OnlineJobs.ph Clients',
    title: 'Marketing Automation & Funnel Specialist',
    start: 'Dec 2025',
    end: 'Present',
    year: '2025',
    points: [
      "Built AI-powered funnels and websites using Replit and GoHighLevel",
      "Created quizzes, surveys, and score-based workflow triggers",
      "Developed advanced automations: triggers, conditions, pipelines, and nurture sequences",
      "Implemented AI agents and chatbots for lead qualification",
      "Configured domains, DNS, and hosting using Cloudflare and SiteGround",
      "Set up Meta and Microsoft Ads accounts; built end-to-end lead gen systems (capture → booking → follow-up)",
    ],
  },
  {
    company: 'NYC Pain MD / Aesthetics21 LLC',
    title: 'Digital Marketing Manager',
    start: 'Aug 2025',
    end: 'Nov 2025',
    year: '2025',
    points: [
      "Managed GoHighLevel funnels, automations, and pipelines",
      "Built and optimized email and SMS campaigns",
      "Troubleshot technical issues across domains, integrations, and CRM",
      "Handled client communication and follow-ups",
    ],
  },
  {
    company: 'Outsourced Doers',
    title: 'Virtual Assistant',
    start: 'Nov 2024',
    end: 'Jul 2025',
    year: '2024',
    points: [
      "Managed email marketing using ActiveCampaign and GoHighLevel",
      "Handled social media scheduling and content posting",
      "Organized CRM data and managed contacts",
      "Assisted with eCommerce product listings and admin tasks",
    ],
  },
  {
    company: 'Jacinto & Lirio',
    title: 'Website Admin Intern',
    start: 'Mar 2024',
    end: 'Jul 2024',
    year: '2024',
    points: [
      "Managed Shopify product listings and inventory",
      "Assisted with email marketing and customer support",
      "Optimized product descriptions and visuals",
    ],
  },
];
