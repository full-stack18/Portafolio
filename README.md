<div align="center">
  <img src="frontend/public/logo-jdev.png" alt="Jdev Logo" width="120" />
  <h1>Portafolio Personal — Jdev</h1>
  <p>Portafolio de desarrollador Full-Stack con estética <strong>modern-retro</strong>, animaciones fluidas, modo terminal, API serverless de contacto y micro-sonidos de interfaz.</p>

  <p>
    <a href="https://jdev-portafolio.vercel.app" target="_blank"><strong>Ver demo en vivo</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" alt="Vitest" />
    <img src="https://img.shields.io/badge/Resend-000000?style=flat-square&logo=resend&logoColor=white" alt="Resend" />
    <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

## Estado del proyecto

- **Frontend:** Completado y desplegado en [jdev-portafolio.vercel.app](https://jdev-portafolio.vercel.app).
- **Backend (API Serverless):** Completado y activo mediante **Vercel Functions** (`frontend/api/contact.ts`) integrado con **Resend** para el envío real del formulario de contacto.
- **Calidad y rendimiento:** Pruebas unitarias en verde con **Vitest** (`8/8`) y *code splitting* optimizado en Vite (`index` reducido a ~168 kB, sin warnings de tamaño de chunk).

## Características principales

- **Identidad visual modern-retro:** Branding pixel-art propio (`<J> Jdev`), paleta `sky/cyan`, cambio entre modo oscuro y claro con transición circular (`View Transitions API`).
- **Easter egg interactivo en el Hero:** Sprite real de caminata pixel-art (PMD SpriteCollab) sobre `"Hola, soy"` que alterna automáticamente entre **Gengar normal** (modo claro) y **Mega Gengar shiny** (modo oscuro), y también permite cambiar entre ambas formas al hacer clic sin *layout shift* (respetando `prefers-reduced-motion`).
- **Animaciones y scroll fluido:** Desplazamiento inercial con Lenis, entradas progresivas (`BlurFade`), parallax en el *Hero*, *Bento Grid* y barra de progreso de lectura.
- **Paleta de comandos (`Ctrl+K`):** Modo terminal interactivo con comandos rápidos para navegar por el sitio o consultar información del perfil.
- **Casos técnicos reales:** Proyectos destacados con filtros animados (`layoutId`), efecto *Spotlight* y modal interactivo de caso técnico (*Visión general*, *Arquitectura* y *Stack y logros*):
  - **Portafolio Personal + API Serverless de Contacto** (`React`, `TypeScript`, `Tailwind CSS`, `Node.js`, `Vercel` + `Resend`).
  - **Chifa Pollería D'Lidia — Sistema de Ventas y Pedidos** (`Next.js`, `React`, `TypeScript`, `Tailwind CSS`, `Node.js`, `Express`, `PostgreSQL`, `Socket.IO`).
- **Micro-sonidos de interfaz:** Integración ligera con **Cuelume** (Web Audio API, sin archivos de audio externos) en navegación, paleta de comandos, contacto, sprite del Hero y modal de proyectos, con botón de *mute* global en el Navbar.
- **Herramientas y diseño:** Marquee de tecnologías de desarrollo, bases de datos, infraestructura y herramientas de diseño (**Figma** y **Canva**).
- **Contacto seguro y validado:** Función serverless con validación de email compartida cliente/servidor, campo *honeypot* anti-spam y credenciales protegidas mediante variables de entorno.
- **Rendimiento optimizado:** Carga diferida (`React.lazy` + `Suspense`) para `CommandPalette` y `ProjectCaseStudyModal`, además de separación manual de chunks (`react`, `motion`, `lucide-react`).
- **SEO y navegación:** Meta tags, Open Graph, Twitter Cards y sincronización del `#hash` en la URL con el *scroll spy*.

## Stack tecnológico

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend (Serverless):** Vercel Functions (Node.js), Resend
- **Testing:** Vitest
- **Animaciones:** Motion (`motion/react`), Lenis
- **Audio UI:** Cuelume
- **Íconos:** Lucide React & SVGs propios
- **Despliegue:** Vercel

## Estructura del repositorio

```text
Portafolio/
└── frontend/                       # SPA en React + Vite + TypeScript + API Serverless
    ├── api/
    │   ├── contact.ts              # Función serverless (Vercel + Resend)
    │   └── contact.test.ts         # Tests unitarios de validación y honeypot
    ├── public/                     # Favicon, logo pixel-art e imágenes estáticas
    └── src/
        ├── assets/
        │   ├── tech/               # Íconos SVG (incluyendo Figma y Canva)
        │   ├── gengar-walk.png     # Spritesheet PMD de Gengar
        │   └── mega-gengar-shiny-walk.png
        ├── components/             # Navbar, Hero, About, SkillsAndTools, Projects,
        │                           # ProjectCaseStudyModal, Contact, CommandPalette, etc.
        ├── data/                   # Datos reales de proyectos y herramientas (portfolioData.ts)
        ├── hooks/                  # Hooks personalizados
        ├── types/                  # Definiciones de tipos en TypeScript
        └── utils/
            ├── email.ts            # Validación compartida de correos
            └── email.test.ts       # Pruebas unitarias con Vitest
```

## Cómo ejecutarlo en local

1. Clona el repositorio:
```bash
git clone https://github.com/full-stack18/Portafolio.git
cd Portafolio
```

2. Instala las dependencias:
```bash
pnpm --dir frontend install
```

3. Configura las variables de entorno (opcional si solo pruebas el frontend; necesario para probar envíos reales con Resend):
```bash
cp frontend/.env.example frontend/.env
```

4. Inicia el servidor de desarrollo:
```bash
pnpm --dir frontend dev
```

5. Comandos de verificación (build, lint y tests):
```bash
pnpm --dir frontend run build
pnpm --dir frontend run lint
pnpm --dir frontend run test
```

## Próximos pasos

- [x] Reemplazar los proyectos de ejemplo por casos técnicos reales (Portafolio y Chifa Pollería D'Lidia).
- [x] Implementar el backend serverless para el formulario de contacto con validación, *honeypot* y envío real (Vercel + Resend).
- [x] Optimizar el rendimiento del bundle (`React.lazy` + *code splitting*) y añadir tests unitarios con Vitest.
- [ ] Agregar un tercer proyecto real destacado (p. ej. **PREVERIX** o **Sweet Control**).
- [ ] Añadir banner `og-image.png` (`1200x630`) con URL absoluta para previsualizaciones en redes sociales.
- [ ] Incorporar descarga directa de CV.

## Contacto

- **GitHub:** [@full-stack18](https://github.com/full-stack18)
- **LinkedIn:** [Juan Pedro Chaupin Sota](https://www.linkedin.com/in/chaupin-sota-juan-pedro-2bb916332)
- **X / Twitter:** [@Juandev21](https://x.com/Juandev21)
- **Email:** juanchaupinsota@gmail.com
