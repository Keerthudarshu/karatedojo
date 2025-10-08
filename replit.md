# Karate Dojo Pro

## Overview
A modern, responsive karate academy website built with HTML5 and Tailwind CSS. The site showcases programs, membership options, gallery, and contact information for a martial arts dojo focused on building character and discipline.

## Project Type
Static website (Frontend only)

## Tech Stack
- **Frontend**: HTML5, Tailwind CSS
- **Build Tools**: Node.js, Tailwind CLI
- **Web Server**: http-server (for development and production)

## Project Structure
```
├── index.html           # Entry point (redirects to homepage)
├── pages/               # All HTML pages
│   ├── homepage.html
│   ├── about.html
│   ├── programs.html
│   ├── gallery.html
│   ├── membership.html
│   └── contact.html
├── css/
│   ├── tailwind.css     # Tailwind source file
│   └── main.css         # Compiled CSS (generated)
├── image/               # Image assets
├── public/              # Static assets (favicon, manifest)
└── tailwind.config.js   # Tailwind configuration
```

## Development Setup

### Running Locally
The site is served on port 5000 with the following workflow:
- **Server**: `npx http-server . -p 5000 -a 0.0.0.0 --cors`

### Build Commands
- `npm run build:css` - Builds CSS for production
- `npm run watch:css` - Watches and rebuilds CSS on changes
- `npm run dev` - Alias for watch:css

## Deployment Configuration
- **Type**: Autoscale (static website)
- **Build**: `npm run build:css`
- **Run**: `npx http-server . -p 5000 -a 0.0.0.0`

## Features
- Responsive design with mobile-first approach
- Custom Tailwind theme with karate academy branding
- Multiple pages: Home, Programs, About, Gallery, Membership, Contact
- Custom animations and transitions
- Professional typography (Montserrat, Inter fonts)

## Recent Changes
- **Oct 8, 2025**: Initial setup in Replit environment
  - Installed dependencies and built Tailwind CSS
  - Configured http-server for static file serving
  - Set up workflow on port 5000
  - Configured deployment settings
  - Added .gitignore for generated files

## Notes
- CSS is built from `css/tailwind.css` to `css/main.css`
- Generated CSS file is excluded from git via .gitignore
- No backend or database required (static site)
