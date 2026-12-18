export type ToolCategory = 'frontend' | 'backend' | 'database' | 'devops'

export type ProjectCategory = 'all' | 'fullstack' | 'frontend' | 'backend'

export type SocialPlatform = 'github' | 'linkedin' | 'x' | 'email'

export interface SocialLink {
  platform: SocialPlatform
  label: string
  url: string
  handle: string
}

export interface DeveloperProfile {
  name: string
  role: string
  tagline: string
  location: string
  availability: string
  email: string
  bioParagraphs: string[]
  highlights: {
    label: string
    value: string
  }[]
  socials: SocialLink[]
}

export interface SkillGroup {
  id: string
  title: string
  description: string
  items: string[]
}

export interface ToolItem {
  name: string
  category: ToolCategory
  level: 'Avanzado' | 'Intermedio' | 'Aprendiendo'
  summary: string
}

export interface ProjectCaseStudy {
  problem: string
  solution: string
  architectureNotes: string[]
}

export interface Project {
  id: string
  title: string
  shortDescription: string
  category: Exclude<ProjectCategory, 'all'>
  stack: string[]
  repoUrl: string
  liveUrl?: string
  featured?: boolean
  caseStudy: ProjectCaseStudy
}

export type ThemeMode = 'light' | 'dark' | 'system'

export type CommandPaletteMode = 'palette' | 'terminal'

export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
  website: string
}
