/**
 * Selected work. Every piece here comes from Lawrence's existing portfolio repo
 * (github.com/lawrencevaldenebro/Portfolio, work.js): same files, same titles.
 * Titles only describe what each piece is; no results or metrics are claimed.
 */
export type WorkCategory = 'GoHighLevel' | 'Web Development' | 'Digital Marketing' | 'Graphic Design' | 'Video Editing';

export type Project = {
  id: string;
  category: WorkCategory;
  title: string;
  /** full-size image (or video poster) */
  image: string;
  thumb?: string;
  w: number;
  h: number;
  /** self-hosted video; av1 is an optional smaller encode */
  video?: string;
  av1?: string;
};

const P = '/images/projects/';
const img = (src: string) => ({ image: `${P}${src}.webp`, thumb: `${P}thumb/${src}.webp` });

const SHOWREEL: Project = {
  id: 'showreel',
  category: 'Video Editing',
  title: 'Motion graphics showreel',
  image: '/posters/work/showreel.jpg',
  video: '/videos/work/showreel-v3.mp4',
  av1: '/videos/work/showreel-v3.av1.mp4',
  w: 1280,
  h: 800,
};

/** The gallery, in the old site's order. */
export const WORK: Project[] = [
  {
    id: 'walked-backward',
    category: 'Video Editing',
    title: '2D animated explainer: What if everyone walked backward?',
    image: '/posters/work/walked-backward.webp',
    video: '/videos/work/walked-backward.mp4',
    w: 720,
    h: 1280,
  },
  { id: 'ad-property-1', category: 'Digital Marketing', title: 'Property management ad', ...img('ad-property-1'), w: 1000, h: 1250 },
  { id: 'social-1', category: 'Graphic Design', title: '"Did you know" post', ...img('social-1'), w: 900, h: 1125 },
  { id: 'web-trade-hero', category: 'Web Development', title: 'Trade company website', ...img('web-trade-hero'), w: 1600, h: 687 },
  { id: 'ad-cleaning-1', category: 'Digital Marketing', title: 'Commercial cleaning ad', ...img('ad-cleaning-1'), w: 1000, h: 1250 },
  {
    id: 'ad-str-reliable-help',
    category: 'Video Editing',
    title: 'Talking-head video ad: short-term rentals',
    image: '/posters/work/ad-str-reliable-help.webp',
    video: '/videos/work/ad-str-reliable-help.mp4',
    w: 720,
    h: 1280,
  },
  { id: 'social-2', category: 'Graphic Design', title: 'Meet-the-team post', ...img('social-2'), w: 900, h: 1125 },
  { id: 'ghl-ai-receptionist', category: 'GoHighLevel', title: 'AI receptionist offer page', ...img('ghl-ai-receptionist'), w: 1143, h: 1089 },
  { id: 'ad-property-3', category: 'Digital Marketing', title: 'Transparent pricing ad', ...img('ad-property-3'), w: 1000, h: 1250 },
  { id: 'ad-cleaning-2', category: 'Digital Marketing', title: 'Signed checklist ad', ...img('ad-cleaning-2'), w: 1000, h: 1250 },
  { id: 'social-4', category: 'Graphic Design', title: 'Fact card post', ...img('social-4'), w: 900, h: 1125 },
  { id: 'web-saas-pricing', category: 'Web Development', title: 'SaaS pricing page', ...img('web-saas-pricing'), w: 1600, h: 721 },
  { id: 'ad-property-sq-b', category: 'Digital Marketing', title: 'Underperforming property ad', ...img('ad-property-sq-b'), w: 1000, h: 1000 },
  { id: 'ghl-roi-calculator', category: 'GoHighLevel', title: 'Interactive ROI calculator', ...img('ghl-roi-calculator'), w: 1400, h: 848 },
  { id: 'social-6', category: 'Graphic Design', title: 'Free walkthrough post', ...img('social-6'), w: 900, h: 1125 },
  { id: 'ad-property-wide-b', category: 'Digital Marketing', title: 'Wide-format property ad', ...img('ad-property-wide-b'), w: 1200, h: 628 },
];

/** Landscape highlights for the 3D carousel. */
export const SHOWCASE: Project[] = [
  SHOWREEL,
  ...['web-trade-hero', 'ad-property-wide-b', 'ghl-ai-receptionist', 'web-saas-pricing', 'ghl-roi-calculator'].map(
    (id) => WORK.find((p) => p.id === id)!,
  ),
];

/** Filter order; labels are the brief's category names. */
export const CATEGORIES: WorkCategory[] = ['GoHighLevel', 'Web Development', 'Digital Marketing', 'Graphic Design', 'Video Editing'];

/** Personal project from the old site, described in its own words. */
export const JOB_BOT = {
  title: 'AI Job Bot',
  tag: 'Personal project · not for sale',
  summary:
    'A personal AI job bot I built and use myself. It finds new jobs, writes a tailored application for each one and sends it, checking every message before it goes out and calling me in only when something needs a human.',
  steps: [
    ['Find', 'New jobs from many sources'],
    ['Write', 'A tailored application for each one'],
    ['Check', 'Reviews every message first'],
    ['Send', 'Applies for me, within safe limits'],
    ['Follow up', 'Tracks replies and follows up'],
  ] as [string, string][],
};
