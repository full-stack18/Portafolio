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
]

export const projectsData: Project[] = [
  {
    id: 'dev-portfolio-api',
    title: 'Portafolio Full-Stack + API de Contacto',
    shortDescription:
      'Esta misma web: SPA modular en React + TypeScript con paleta de comandos Ctrl+K conectada a una API REST en Node.js.',
    category: 'fullstack',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express'],
    repoUrl: 'https://github.com/tu-usuario/pagina-web-personal',
    liveUrl: '#inicio',
    featured: true,
    caseStudy: {
      problem:
        'La mayoría de portafolios son páginas estáticas que no demuestran dominio real de arquitectura cliente-servidor ni manejo de estado complejo.',
      solution:
        'Separación clara entre frontend tipado en React/Vite y backend independiente en Node.js con validación de formularios, estado del servidor y paleta de comandos rápida.',
      architectureNotes: [
        'Capa de tipos compartidos y componentes desacoplados de los datos.',
        'Atajos globales de teclado (Ctrl+K) con limpieza de listeners en useEffect.',
        'Backend preparado para validar envíos y proteger credenciales vía .env.',
      ],
    },
  },
  {
    id: 'taskflow-dashboard',
    title: 'TaskFlow — Gestor de Tareas por Prioridad',
    shortDescription:
      'Aplicación de productividad con filtros en tiempo real, estados persistentes y diseño limpio orientado a teclado.',
    category: 'frontend',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    repoUrl: 'https://github.com/tu-usuario/taskflow-app',
    caseStudy: {
      problem:
        'Los gestores tradicionales suelen sobrecargar la interfaz y dificultar el filtrado rápido por estado o etiqueta.',
      solution:
        'Interfaz minimalista con estado derivado (sin duplicar arrays filtrados) y tipado estricto para transiciones entre estados.',
      architectureNotes: [
        'Cálculo de métricas y filtros mediante funciones puras en lugar de efectos.',
        'Uso de tipos unión discriminados para acciones del tablero.',
        'Diseño responsive con CSS Grid en Tailwind.',
      ],
    },
  },
  {
    id: 'auth-rate-limiter-api',
    title: 'API REST Segura con Rate Limiting',
    shortDescription:
      'Servicio backend en Node.js con validación de esquemas, manejo centralizado de errores y protección contra abuso de peticiones.',
    category: 'backend',
    stack: ['Node.js', 'TypeScript', 'Express', 'REST'],
    repoUrl: 'https://github.com/tu-usuario/node-secure-api',
    caseStudy: {
      problem:
        'Las APIs sin validación estricta ni límites de peticiones quedan expuestas a datos corruptos y saturación.',
      solution:
        'Pipeline de middlewares encadenados para validar entradas antes de llegar al controlador y responder siempre con formatos JSON consistentes.',
      architectureNotes: [
        'Middleware global de errores con códigos HTTP semánticos (400, 429, 500).',
        'Variables de entorno tipadas al arrancar el servidor (fail-fast).',
        'Estructura separada en routes, controllers y services.',
      ],
    },
  },
]
