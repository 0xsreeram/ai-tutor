const lessons = [
  {
    title: 'Introduction to HTML',
    topic: 'html',
    difficulty: 'beginner',
    order: 1,
    description: 'Learn the building blocks of web pages with HTML — structure, semantics, forms, tables, and multimedia.',
    estimatedMinutes: 45,
    objectives: ['Understand HTML document structure', 'Use semantic HTML5 elements', 'Build forms and tables', 'Embed images, audio and video'],
    tags: ['html', 'web', 'beginner', 'semantic'],
    content: `# Introduction to HTML

HTML (HyperText Markup Language) is the standard language for creating web pages. Every website you visit is built on HTML.

## Syllabus
1. What is HTML & How the Web Works
2. Document Structure & DOCTYPE
3. Text Elements & Headings
4. Links, Images & Multimedia
5. Lists & Tables
6. Forms & Input Elements
7. Semantic HTML5
8. Accessibility Basics

## 1. How the Web Works
When you type a URL, your browser sends an HTTP request to a server, which responds with HTML. The browser **parses** the HTML and renders the page.

## 2. Document Structure
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Website</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <nav><a href="/">Home</a> | <a href="/about">About</a></nav>
  </header>
  <main>
    <h1>Welcome</h1>
    <p>This is my website.</p>
  </main>
  <footer>&copy; 2024</footer>
</body>
</html>
\`\`\`

## 3. Text Elements
- \`<h1>\` to \`<h6>\` — Headings (only one \`<h1>\` per page)
- \`<p>\` — Paragraphs
- \`<strong>\` — Bold (semantic importance)
- \`<em>\` — Italic (emphasis)
- \`<br>\` — Line break
- \`<blockquote>\` — Quotations

## 4. Links & Images
\`\`\`html
<a href="https://example.com" target="_blank" rel="noopener">Visit Example</a>
<img src="photo.jpg" alt="A scenic mountain view" width="600">
<video src="clip.mp4" controls width="640"></video>
<audio src="song.mp3" controls></audio>
\`\`\`

## 5. Lists & Tables
\`\`\`html
<!-- Unordered list -->
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>

<!-- Table -->
<table>
  <thead>
    <tr><th>Name</th><th>Age</th></tr>
  </thead>
  <tbody>
    <tr><td>Alice</td><td>25</td></tr>
    <tr><td>Bob</td><td>30</td></tr>
  </tbody>
</table>
\`\`\`

## 6. Forms
\`\`\`html
<form action="/submit" method="POST">
  <label for="name">Name:</label>
  <input type="text" id="name" name="name" required>

  <label for="email">Email:</label>
  <input type="email" id="email" name="email" required>

  <label for="message">Message:</label>
  <textarea id="message" name="message" rows="4"></textarea>

  <select name="topic">
    <option value="general">General</option>
    <option value="support">Support</option>
  </select>

  <button type="submit">Send</button>
</form>
\`\`\`

## 7. Semantic HTML5
Use semantic elements for better accessibility and SEO:
- \`<header>\`, \`<footer>\` — Page/section header and footer
- \`<nav>\` — Navigation links
- \`<main>\` — Primary content
- \`<article>\` — Self-contained content
- \`<section>\` — Thematic grouping
- \`<aside>\` — Sidebar content
- \`<figure>\` + \`<figcaption>\` — Images with captions

## 8. Accessibility
- Always use \`alt\` attributes on images
- Use proper heading hierarchy (\`h1\` → \`h2\` → \`h3\`)
- Label all form inputs with \`<label>\`
- Use ARIA roles when needed: \`role="navigation"\``,
    codeExamples: [
      { title: 'Complete HTML Page', language: 'html', code: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>Portfolio</title>\n</head>\n<body>\n  <header>\n    <nav>\n      <a href="#about">About</a>\n      <a href="#projects">Projects</a>\n    </nav>\n  </header>\n  <main>\n    <section id="about">\n      <h1>Jane Doe</h1>\n      <p>Full-Stack Developer</p>\n    </section>\n    <section id="projects">\n      <h2>Projects</h2>\n      <article>\n        <h3>Todo App</h3>\n        <p>A React + Node.js task manager.</p>\n      </article>\n    </section>\n  </main>\n  <footer>&copy; 2024 Jane Doe</footer>\n</body>\n</html>' },
      { title: 'Contact Form', language: 'html', code: '<form action="/api/contact" method="POST">\n  <label for="name">Full Name</label>\n  <input type="text" id="name" name="name" required>\n\n  <label for="email">Email</label>\n  <input type="email" id="email" name="email" required>\n\n  <label for="subject">Subject</label>\n  <select id="subject" name="subject">\n    <option>General Inquiry</option>\n    <option>Bug Report</option>\n    <option>Feature Request</option>\n  </select>\n\n  <label for="msg">Message</label>\n  <textarea id="msg" name="message" rows="5"></textarea>\n\n  <button type="submit">Send Message</button>\n</form>' }
    ]
  },
  {
    title: 'CSS Fundamentals',
    topic: 'css',
    difficulty: 'beginner',
    order: 2,
    description: 'Style your web pages with CSS — selectors, box model, Flexbox, Grid, animations, and responsive design.',
    estimatedMinutes: 60,
    objectives: ['Master CSS selectors and specificity', 'Understand the box model', 'Build layouts with Flexbox and Grid', 'Create responsive designs with media queries', 'Add transitions and animations'],
    tags: ['css', 'styling', 'flexbox', 'grid', 'responsive'],
    content: `# CSS Fundamentals

CSS (Cascading Style Sheets) controls the visual presentation of HTML elements — colors, fonts, spacing, layouts, and animations.

## Syllabus
1. How CSS Works — Cascade, Specificity, Inheritance
2. Selectors — Element, Class, ID, Attribute, Pseudo
3. Box Model — Content, Padding, Border, Margin
4. Colors & Typography
5. Flexbox Layouts
6. CSS Grid Layouts
7. Responsive Design & Media Queries
8. Transitions & Animations
9. CSS Variables (Custom Properties)

## 1. The Cascade & Specificity
CSS applies styles based on specificity:
- Inline styles: \`1000\`
- ID selectors: \`100\`
- Class/attribute selectors: \`10\`
- Element selectors: \`1\`

\`\`\`css
/* Specificity: 1 */
p { color: black; }

/* Specificity: 10 */
.highlight { color: blue; }

/* Specificity: 100 */
#title { color: red; }

/* Specificity: 11 (element + class) */
p.highlight { color: green; }
\`\`\`

## 2. Selectors
\`\`\`css
/* Attribute selector */
input[type="email"] { border-color: blue; }

/* Pseudo-classes */
a:hover { color: red; }
li:nth-child(odd) { background: #f5f5f5; }
input:focus { outline: 2px solid blue; }

/* Pseudo-elements */
p::first-line { font-weight: bold; }
.quote::before { content: open-quote; }
\`\`\`

## 3. Box Model
Every element is a rectangular box:
\`\`\`
┌──────────── margin ────────────┐
│ ┌────────── border ──────────┐ │
│ │ ┌──────── padding ───────┐ │ │
│ │ │       content          │ │ │
│ │ └────────────────────────┘ │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
\`\`\`

\`\`\`css
.box {
  width: 300px;
  padding: 20px;
  border: 2px solid #333;
  margin: 16px;
  box-sizing: border-box; /* Include padding/border in width */
}
\`\`\`

## 4. Colors & Typography
\`\`\`css
:root {
  --primary: #6366f1;
  --text: #1a1a2e;
}

body {
  font-family: 'Inter', sans-serif;
  font-size: 16px;
  line-height: 1.6;
  color: var(--text);
}

h1 {
  font-size: 2.5rem;
  background: linear-gradient(135deg, #6366f1, #06b6d4);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
\`\`\`

## 5. Flexbox
\`\`\`css
.nav {
  display: flex;
  justify-content: space-between; /* Main axis */
  align-items: center;            /* Cross axis */
  gap: 16px;
}

.card-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.card {
  flex: 1 1 300px; /* grow, shrink, basis */
}
\`\`\`

## 6. CSS Grid
\`\`\`css
.dashboard {
  display: grid;
  grid-template-columns: 250px 1fr;
  grid-template-rows: 60px 1fr;
  grid-template-areas:
    "sidebar header"
    "sidebar main";
  min-height: 100vh;
}

.sidebar { grid-area: sidebar; }
.header  { grid-area: header; }
.main    { grid-area: main; }

/* Responsive card grid */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}
\`\`\`

## 7. Responsive Design
\`\`\`css
/* Mobile-first approach */
.container { padding: 16px; }

@media (min-width: 640px) {
  .container { max-width: 640px; margin: 0 auto; }
}

@media (min-width: 1024px) {
  .container { max-width: 1024px; }
}
\`\`\`

## 8. Transitions & Animations
\`\`\`css
.button {
  transition: all 0.2s ease;
}
.button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}

.card { animation: fadeIn 0.3s ease forwards; }
\`\`\`

## 9. CSS Variables
\`\`\`css
:root {
  --radius: 8px;
  --shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.card {
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
\`\`\``,
    codeExamples: [
      { title: 'Glassmorphism Card', language: 'css', code: '.glass-card {\n  background: rgba(255, 255, 255, 0.08);\n  backdrop-filter: blur(12px);\n  border: 1px solid rgba(255, 255, 255, 0.1);\n  border-radius: 16px;\n  padding: 24px;\n  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);\n  transition: transform 0.2s ease;\n}\n\n.glass-card:hover {\n  transform: translateY(-4px);\n}' },
      { title: 'Responsive Grid Layout', language: 'css', code: '.page {\n  display: grid;\n  grid-template-columns: 1fr;\n  gap: 24px;\n  padding: 16px;\n}\n\n@media (min-width: 768px) {\n  .page {\n    grid-template-columns: 250px 1fr;\n  }\n}\n\n@media (min-width: 1200px) {\n  .page {\n    grid-template-columns: 280px 1fr 300px;\n  }\n}' },
      { title: 'Button Styles', language: 'css', code: '.btn {\n  padding: 10px 24px;\n  border: none;\n  border-radius: 8px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: all 0.2s;\n}\n\n.btn-primary {\n  background: linear-gradient(135deg, #6366f1, #8b5cf6);\n  color: white;\n}\n\n.btn-primary:hover {\n  transform: translateY(-1px);\n  box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4);\n}' }
    ]
  }
];

module.exports = lessons;
