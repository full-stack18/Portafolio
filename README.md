<div align="center">
  <img src="frontend/public/logo-jdev.png" alt="Jdev Logo" width="120" />
  <h1>Portafolio Personal — Jdev</h1>
  <p>Portafolio de desarrollador Full-Stack con estética <strong>modern-retro</strong>, animaciones fluidas, modo terminal y micro-sonidos de interfaz.</p>

  <p>
    <a href="https://jdev-portafolio.vercel.app" target="_blank"><strong>Ver demo en vivo</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  </p>
</div>

## Estado del proyecto

- **Frontend:** Completado y desplegado en [jdev-portafolio.vercel.app](https://jdev-portafolio.vercel.app).
- **Backend:** Pendiente de desarrollo. Próximamente se implementará una API REST para gestionar el envío real del formulario de contacto y datos dinámicos.

## Características actuales (Frontend)

- **Identidad visual modern-retro:** Branding pixel-art propio (`<J> Jdev`), paleta `sky/cyan` y cambio entre modo oscuro y claro con transición circular (`View Transitions API`).
- **Animaciones y scroll fluido:** Desplazamiento inercial con Lenis, entradas progresivas (`BlurFade`), parallax en el *Hero*, *Bento Grid* y barra de progreso de lectura.
- **Paleta de comandos (`Ctrl+K`):** Modo terminal interactivo con comandos rápidos para navegar por el sitio o consultar información del perfil.
- **Sección de Proyectos:** Filtros animados con `layoutId`, reordenamiento fluido y efecto *Spotlight* reactivo al cursor.
- **Micro-sonidos de interfaz:** Integración ligera con Cuelume (Web Audio API, sin archivos de audio externos) y control para silenciar desde el Navbar.
- **Contacto y UX:** Enlaces sociales con relleno progresivo (*wipe*), copia rápida de correo con confirmación visual y sonora, y formulario con validación *inline* en cliente.
- **SEO y navegación:** Meta tags, Open Graph, Twitter Cards y sincronización del `#hash` en la URL con el *scroll spy*.

## Stack tecnológico

- **Framework y lenguaje:** React, TypeScript, Vite
- **Estilos:** Tailwind CSS
- **Animaciones:** Motion (`motion/react`), Lenis
- **Audio UI:** Cuelume
- **Íconos:** Lucide React
- **Despliegue:** Vercel

## Estructura del repositorio

```text
Portafolio/
└── frontend/           # Aplicación SPA en React + Vite + TypeScript
    ├── public/         # Favicon, logo pixel-art e imágenes estáticas
    └── src/
        ├── components/ # Navbar, Hero, About, SkillsAndTools, Projects, Contact, CommandPalette
        ├── data/       # Datos del portafolio
        ├── hooks/      # Hooks personalizados
        └── types/      # Definiciones de tipos en TypeScript
```


## Cómo ejecutarlo en local

1. Clona el repositorio:
```bash
git clone [https://github.com/full-stack18/Portafolio.git](https://github.com/full-stack18/Portafolio.git)
cd Portafolio

```


2. Instala las dependencias del frontend:
```bash
pnpm --dir frontend install

```


3. Inicia el servidor de desarrollo:
```bash
pnpm --dir frontend dev

```


4. Genera el build de producción:
```bash
pnpm --dir frontend run build

```



## Próximos pasos

* [ ] Reemplazar los proyectos de ejemplo por casos técnicos reales.
* [ ] Desarrollar el backend (API REST en Node.js/Express para el formulario de contacto con validación y *rate limiting*).
* [ ] Añadir banner `og-image.png` (`1200x630`) con URL absoluta para previsualizaciones en redes sociales.
* [ ] Incorporar descarga directa de CV.

## Contacto

* **GitHub:** [@full-stack18](https://github.com/full-stack18)
* **LinkedIn:** [Juan Pedro Chaupin Sota](https://www.google.com/search?q=https://www.linkedin.com/in/chaupin-sota-juan-pedro-2bb916332)
* **X / Twitter:** [@Juandev21](https://x.com/Juandev21)
* **Email:** juanchaupinsota@gmail.com
