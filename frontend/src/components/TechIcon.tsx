import { Code2 } from 'lucide-react'
import canvaIcon from '../assets/tech/canva.svg'
import dockerIcon from '../assets/tech/docker.svg'
import expressIcon from '../assets/tech/express.svg'
import figmaIcon from '../assets/tech/figma.svg'
import gitIcon from '../assets/tech/git.svg'
import githubIcon from '../assets/tech/github.svg'
import javaIcon from '../assets/tech/java.svg'
import javascriptIcon from '../assets/tech/javascript.svg'
import mysqlIcon from '../assets/tech/mysql.svg'
import nextjsIcon from '../assets/tech/nextjs.svg'
import nodejsIcon from '../assets/tech/nodejs.svg'
import postgresqlIcon from '../assets/tech/postgresql.svg'
import pythonIcon from '../assets/tech/python.svg'
import reactIcon from '../assets/tech/react.svg'
import sqlserverIcon from '../assets/tech/sqlserver.svg'
import tailwindcssIcon from '../assets/tech/tailwindcss.svg'
import typescriptIcon from '../assets/tech/typescript.svg'
import vitejsIcon from '../assets/tech/vitejs.svg'

interface TechIconProps {
  name: string
  className?: string
}

interface IconAsset {
  src: string
  invertInDark?: boolean
}

const TECH_ICONS: Record<string, IconAsset> = {
  typescript: { src: typescriptIcon },
  javascript: { src: javascriptIcon },
  react: { src: reactIcon },
  'next.js': { src: nextjsIcon, invertInDark: true },
  'tailwind css': { src: tailwindcssIcon },
  'node.js': { src: nodejsIcon },
  express: { src: expressIcon, invertInDark: true },
  python: { src: pythonIcon },
  java: { src: javaIcon },
  postgresql: { src: postgresqlIcon },
  'sql server': { src: sqlserverIcon },
  mysql: { src: mysqlIcon },
  docker: { src: dockerIcon },
  git: { src: gitIcon },
  github: { src: githubIcon, invertInDark: true },
  vite: { src: vitejsIcon },
  figma: { src: figmaIcon },
  canva: { src: canvaIcon },
}

function resolveKey(raw: string): string {
  if (raw.includes('typescript')) return 'typescript'
  if (raw.includes('javascript')) return 'javascript'
  if (raw.includes('next')) return 'next.js'
  if (raw.includes('react')) return 'react'
  if (raw.includes('tailwind')) return 'tailwind css'
  if (raw.includes('node')) return 'node.js'
  if (raw.includes('express')) return 'express'
  if (raw.includes('python')) return 'python'
  if (raw.includes('java')) return 'java'
  if (raw.includes('sql server') || raw.includes('mssql')) return 'sql server'
  if (raw.includes('mysql')) return 'mysql'
  if (raw.includes('postgres') || raw === 'sql') return 'postgresql'
  if (raw.includes('docker')) return 'docker'
  if (raw.includes('github')) return 'github'
  if (raw.includes('git')) return 'git'
  if (raw.includes('vite')) return 'vite'
  if (raw.includes('figma')) return 'figma'
  if (raw.includes('canva')) return 'canva'
  if (raw.includes('rest')) return 'rest'
  return raw
}

export function TechIcon({ name, className = 'h-5 w-5' }: TechIconProps) {
  const key = resolveKey(name.trim().toLowerCase())

  if (key === 'rest') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={`${className} text-[#0284C7] dark:text-[#38BDF8]`}
        aria-hidden="true"
      >
        <path
          d="M8.5 5C6.8 5 6 5.8 6 7.4v2.3c0 1.1-.6 1.8-1.5 2.3.9.5 1.5 1.2 1.5 2.3v2.3c0 1.6.8 2.4 2.5 2.4M15.5 5c1.7 0 2.5.8 2.5 2.4v2.3c0 1.1.6 1.8 1.5 2.3-.9.5-1.5 1.2-1.5 2.3v2.3c0 1.6-.8 2.4-2.5 2.4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      </svg>
    )
  }

  const asset = TECH_ICONS[key]
  if (asset) {
    return (
      <img
        src={asset.src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`${className} object-contain${asset.invertInDark ? ' dark:invert' : ''}`}
      />
    )
  }

  return (
    <Code2
      className={`${className} text-[var(--accent-primary)]`}
      aria-hidden="true"
    />
  )
}
