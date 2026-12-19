import type {
  DeveloperProfile,
  Project,
  SkillGroup,
  ToolItem,
} from '../types/portfolio'

export const developerProfile: DeveloperProfile = {
  name: 'Juan Chaupin',
  role: 'Desarrollador de Software Full-Stack',
  tagline:
    'Construyo aplicaciones web modernas con TypeScript, React, Tailwind CSS y Node.js, priorizando código limpio y arquitectura comprensible.',
  location: 'Remoto / Latinoamérica',
  availability: 'Disponible para nuevos proyectos',
  email: 'juanchaupinsota@gmail.com',
  bioParagraphs: [
    'Soy desarrollador de software enfocado en crear productos digitales rápidos, mantenibles y con una experiencia de usuario cuidada de principio a fin.',
    'Me interesa entender a fondo cómo funcionan las herramientas que uso: desde el tipado estático en TypeScript y el diseño de interfaces en React + Tailwind, hasta el diseño de APIs seguras y escalables en Node.js.',
  ],
  highlights: [
    { label: 'Enfoque principal', value: 'Full-Stack TS' },
    { label: 'Arquitectura', value: 'APIs REST & SPA' },
    { label: 'Buenas prácticas', value: 'Clean Code & Git' },
  ],
  socials: [
    {
      platform: 'github',
      label: 'GitHub',
      url: 'https://github.com/full-stack18',
      handle: '@full-stack18',
    },
    {
      platform: 'linkedin',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/in/chaupin-sota-juan-pedro-2bb916332/',
      handle: '/in/chaupin-sota-juan-pedro',
    },
    {
      platform: 'x',
      label: 'X / Twitter',
      url: 'https://x.com/Juandev21',
      handle: '@Juandev21',
    },
    {
      platform: 'email',
      label: 'Email',
      url: 'mailto:juanchaupinsota@gmail.com',
      handle: 'juanchaupinsota@gmail.com',
    },
  ],
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend-arch',
    title: 'Desarrollo Frontend Moderno',
    description:
      'Construcción de interfaces modulares, accesibles y adaptables a cualquier pantalla.',
    items: [
      'Arquitectura basada en componentes reutilizables',
      'Manejo de estado, props y ciclo de vida en React',
      'Diseño responsive Mobile-First con Tailwind CSS',
      'Tipado estricto de datos y formularios con TypeScript',
    ],
  },
  {
    id: 'backend-api',
    title: 'Backend & APIs con Node.js',
    description:
      'Diseño de servicios HTTP claros, validados y preparados para producción.',
    items: [
      'Rutas RESTful, middlewares y manejo de errores',
      'Validación de payloads y seguridad básica (CORS, .env)',
      'Comunicación asíncrona Cliente ↔ Servidor (fetch / JSON)',
      'Modelado de datos y persistencia en bases de datos',
    ],
  },
  {
    id: 'engineering',
    title: 'Ingeniería y Flujo de Trabajo',
    description:
      'Hábitos técnicos que marcan la diferencia al trabajar en equipo.',
    items: [
      'Control de versiones con Git (ramas, commits claros)',
      'Depuración sistemática y lectura de trazas/logs',
      'Separación de responsabilidades y código legible',
      'Documentación técnica clara para otros desarrolladores',
    ],
  },
]

export const masteredTools: ToolItem[] = [
  {
    name: 'TypeScript',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Interfaces, tipos unión, genéricos básicos y detección temprana de bugs.',
  },
  {
    name: 'JavaScript',
    category: 'frontend',
    level: 'Avanzado',
    summary: 'Async/await, closures, métodos de arrays y manipulación del DOM.',
  },
  {
    name: 'React',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Componentes funcionales, hooks (useState, useEffect) y composición.',
  },
  {
    name: 'Next.js',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Enrutamiento App Router, renderizado híbrido y optimización full-stack.',
  },
  {
    name: 'Tailwind CSS',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Flexbox, Grid, diseño responsive, estados hover/focus y tokens.',
  },
  {
    name: 'Node.js',
    category: 'backend',
    level: 'Intermedio',
    summary: 'Entorno de ejecución en servidor, módulos ESM y manejo de procesos.',
  },
  {
    name: 'Express',
    category: 'backend',
    level: 'Intermedio',
    summary: 'Endpoints, middlewares, validación de peticiones y códigos HTTP.',
  },
  {
    name: 'Python',
    category: 'backend',
    level: 'Intermedio',
    summary: 'Automatización, scripting y desarrollo de servicios backend.',
  },
  {
    name: 'Java',
    category: 'backend',
    level: 'Intermedio',
    summary: 'Programación orientada a objetos, estructuras de datos y servicios.',
  },
  {
    name: 'PostgreSQL',
    category: 'database',
    level: 'Aprendiendo',
    summary: 'Consultas relacionales, diseño de tablas e integridad de datos.',
  },
  {
    name: 'Microsoft SQL Server',
    category: 'database',
    level: 'Intermedio',
    summary: 'T-SQL, procedimientos almacenados y modelado relacional.',
  },
  {
    name: 'MySQL',
    category: 'database',
    level: 'Intermedio',
    summary: 'Consultas SQL, índices y administración de bases relacionales.',
  },
  {
    name: 'Docker',
    category: 'devops',
    level: 'Aprendiendo',
    summary: 'Contenedores, Dockerfiles y entornos reproducibles.',
  },
  {
    name: 'Git',
    category: 'devops',
    level: 'Intermedio',
    summary: 'Control de versiones, ramas y flujos colaborativos.',
  },
  {
    name: 'Figma',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Prototipado de interfaces, componentes reutilizables y sistemas de diseño.',
  },
  {
    name: 'Canva',
    category: 'frontend',
    level: 'Intermedio',
    summary: 'Diseño visual rápido para presentaciones, recursos gráficos y branding.',
  },
]

export const projectsData: Project[] = [
  {
    id: 'dev-portfolio-api',
    title: 'Portafolio Personal + API Serverless de Contacto',
    shortDescription:
      'SPA modular en React + TypeScript con paleta de comandos Ctrl+K, optimización de bundle y función serverless en Vercel + Resend para contacto.',
    category: 'fullstack',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js'],
    repoUrl: 'https://github.com/full-stack18/Portafolio',
    liveUrl: '#inicio',
    featured: true,
    caseStudy: {
      problem:
        'La mayoría de portafolios son páginas estáticas que no muestran validación real de lado servidor, optimización de rendimiento ni pruebas automatizadas.',
      solution:
        'Frontend modular en React/Vite conectado a una función serverless (api/contact.ts) en Vercel con Resend, validación compartida (frontend/backend), honeypot anti-spam, tests en Vitest y paleta de comandos rápida.',
      architectureNotes: [
        'Capa de tipos compartidos, componentes desacoplados y code splitting con React.lazy + Vite.',
        'Función serverless en Vercel + Resend con validación de email compartida, honeypot y credenciales en variables de entorno.',
        'Pruebas unitarias con Vitest para la validación de correos y la lógica de la API de contacto, además de atajos globales (Ctrl+K).',
      ],
    },
  },
  {
    id: 'dlidia-sistema-ventas',
    title: "Chifa Pollería D'Lidia - Sistema de Ventas y Pedidos",
    shortDescription:
      'Sistema integral de ventas, pedidos en línea, cocina, caja, reparto y analítica en tiempo real con REST, WebSockets y arquitectura por capas.',
    category: 'fullstack',
    stack: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'PostgreSQL',
    ],
    repoUrl: 'https://github.com/full-stack18/dlidia-sistema-ventas',
    featured: true,
    caseStudy: {
      problem:
        'Un restaurante con atención en salón, pedidos en línea y delivery requiere coordinar caja, cocina y motorizados en tiempo real, evitando pérdidas de comandas y estados inconsistentes.',
      solution:
        'Arquitectura cliente-servidor desacoplada (dlidia-backend en Node.js/Express 5 + Socket.IO + PostgreSQL y dlidia-frontend en Next.js 16/React 19) con vistas públicas (/, /seguimiento/[id], /ubicacion) y paneles internos por rol (/admin, /analitica, /caja, /cocina, /motorizado).',
      architectureNotes: [
        'Backend por capas (routes, controllers, services, repositories, validators, middleware) con JWT, loginRateLimit y validación de esquemas Zod.',
        'Máquina de estados (pedidoStateMachine.js) y reglas de negocio (pedidoRules.js) cubiertas con pruebas unitarias en dlidia-backend/test/.',
        'Sincronización en tiempo real mediante Socket.IO y migraciones SQL en PostgreSQL (estados de delivery y promociones con vigencia).',
        'Entrega reproducible en un clic con scripts iniciar_sistema.bat (Windows) e iniciar_sistema.sh (Linux/macOS).',
      ],
    },
  },
]
