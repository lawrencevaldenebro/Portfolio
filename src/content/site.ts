/**
 * Facts about Lawrence used across the site.
 * Source: project brief + public resume. Do not add claims that aren't sourced.
 */
export const SITE = {
  name: 'Lawrence Valdenebro',
  firstName: 'Lawrence',
  lastName: 'Valdenebro',
  title: 'Marketing Automation & Funnel Specialist',
  location: 'Quezon, Philippines',
  locationShort: 'Quezon, PH',
  timezoneLabel: 'GMT+8',
  email: 'lawrencevaldenebro@gmail.com',
  emailSubject: 'Project inquiry',
  resumeUrl: '/resume/Lawrence-Valdenebro-Resume.pdf',
  /** Only verified profile URLs go here (none confirmed yet). */
  socials: [] as { label: string; href: string }[],
} as const;

export const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(SITE.emailSubject)}`;

/** Section registry: ids, labels and rail indices. Order = page order. */
export const SECTIONS = [
  { id: 'top', label: 'Intro', nav: false },
  { id: 'about', label: 'About', nav: false },
  { id: 'capabilities', label: 'Capabilities', nav: true },
  { id: 'work', label: 'Work', nav: true },
  { id: 'process', label: 'Process', nav: true },
  { id: 'experience', label: 'Experience', nav: true },
  { id: 'contact', label: 'Contact', nav: true },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];
