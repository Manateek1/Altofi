import { legalDocuments } from './legal'
import { navGroups } from './site'

export const publicPaths = [...new Set([
  '/',
  '/waitlist',
  ...navGroups.flatMap((group) => group.links.map((link) => link.href)),
  ...legalDocuments.map((document) => `/legal/${document.slug}`),
])]
