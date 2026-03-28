# slbouknight.github.io

Personal portfolio — simulation engineer, aerospace & defense.

## Structure

```
slbouknight.github.io/
├── index.html              ← Main single-page site (About, Resume, Projects, Contact)
├── css/
│   ├── style.css           ← Global styles + design system
│   └── project.css         ← Styles for project detail pages
├── js/
│   └── main.js             ← Nav scroll, mobile menu, clock, scroll reveal
├── projects/
│   ├── project-one.html    ← Project detail template (copy for each new project)
│   ├── project-two.html
│   └── project-three.html
└── assets/
    ├── bouknight-resume.pdf  ← Drop your PDF here
    └── icons/                ← Any SVG icons you add

```

## Getting Started

1. Update `index.html`:
   - Replace placeholder text in About, Resume, and Contact sections
   - Swap in your real email, LinkedIn URL, GitHub handle
   - Add/edit project cards in the Projects section

2. Drop your resume PDF at `assets/bouknight-resume.pdf`

3. For each project, copy `projects/project-one.html`, rename it, and fill in:
   - Title, tags, description
   - Tech stack, role, any public links
   - Screenshots (replace `.img-placeholder` with `<img>`)
   - Then link the card in `index.html` to the new page

4. Update the nav links in project pages to point back correctly (`../index.html#section`)

## Deployment

Push to the `main` branch — GitHub Pages will serve `index.html` automatically.
No build step needed, no dependencies, no framework.

## Fonts

IBM Plex Sans + IBM Plex Mono loaded from Google Fonts.
Both are open source (SIL OFL) — self-host them if you want zero external requests.
