# Resume Builder

A modern, client-side **ATS Resume Builder & Old CV Converter** built with React, TypeScript, Vite, and Tailwind CSS. Build a resume from scratch, switch across 25 recruiter-tested templates, or upload an existing PDF/DOCX/TXT resume and convert it automatically into a clean, ATS-friendly design.

## Features

- **25 Recruiter-Tested Templates**
  - Includes *Modern Professional, Classic Professional, Minimalist, Creative, Tech / AI, Corporate, Elegant, Modern & Bold, ATS Friendly, Professional Two Column, Classic Clean & Crisp, Colorful Creative, Tech Professional, Clean Green & White, Minimalist Warm Accent, Soft Rose Creative, Compact Resume, Academic, Fresh Graduate, Power Impact Performance, Non-Technical Professional, Navy & Gold Pro, Charcoal Corner, Sage Organic,* and *Espresso Serif Tech*.
  - Filter templates by **Category** (`Tech`, `Creative`, `Corporate`, `Executive`, `Minimal`, `Academic`, `Medical`, `Finance`), **Layout** (`With Photo`, `No Photo`, `Single Column`, `Two Column`), **Search**, **ATS-Friendly toggle**, and **Saved Favorites**.
- **Old CV Upload & Auto-Converter**
  - Upload `.pdf`, `.docx`, `.txt`, or `.json` resumes (or paste raw CV text) directly in the browser — 100% client-side with zero server uploads.
  - Reconstructs PDF visual lines and extracts embedded Page 1 hyperlinks, contact info, portfolio URLs, summary, experience bullets, education, skills, projects, certifications, and languages.
- **Live ATS Score (0–100) & Bullet Enhancer**
  - Evaluates contact completeness, links, summary length, quantified metrics, action verbs, and skill coverage in real time.
  - Includes a **Job Description Keyword Matcher** and one-click experience bullet enhancement.
- **Cover Letter Builder**
  - Auto-drafts a tailored cover letter synced with your resume profile with copy and PDF print support.
- **Clean A4 PDF, Word (`.docx`), & JSON Export**
  - Dedicated zoom-independent A4 print layout (`14mm` top/bottom margins across multi-page resumes) with clickable Email, Phone, LinkedIn, GitHub, Portfolio, and Project links.
  - Export editable Microsoft Word (`.docx`) files with clickable hyperlinks or save/restore JSON backups.
- **Light & Dark UI**
  - Clean light-first interface with a navbar theme toggle and automatic `localStorage` persistence.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons
- **Client-Side CV Parsing:** `pdfjs-dist` (PDF), `mammoth` (DOCX)
- **Document Export:** `docx`, `file-saver`, native browser A4 Print-to-PDF

## Project Structure

```text
Resume_Builder/
├── public/
│   ├── logo.svg
│   └── profile.jpg
├── src/
│   ├── components/
│   │   ├── templates/
│   │   │   └── ResumePreview.tsx
│   │   ├── AtsPanel.tsx
│   │   ├── CoverLetterBuilder.tsx
│   │   ├── ImportCvModal.tsx
│   │   ├── ResumeEditor.tsx
│   │   └── TemplatesGallery.tsx
│   ├── data/
│   │   ├── defaultResume.ts
│   │   └── templatesCatalog.ts
│   ├── types/
│   │   └── resume.ts
│   ├── utils/
│   │   ├── atsScorer.ts
│   │   ├── cvParser.ts
│   │   └── docxExport.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js 18+
- `pnpm` (or `npm`)

### Installation & Development

```bash
pnpm install
pnpm dev
```

### Production Build

```bash
pnpm run build
```

## Contact

- Email: [rizwanullahork1@gmail.com](mailto:rizwanullahork1@gmail.com)
