const moreL = [
    {
        title: 'JavaScript Basics',
        topic: 'javascript', difficulty: 'beginner', order: 3,
        description: 'Master JavaScript: variables, functions, arrays, objects, DOM manipulation, and async programming.',
        estimatedMinutes: 75,
        objectives: ['Declare variables with let/const', 'Write functions and arrow functions', 'Manipulate arrays and objects', 'Handle DOM events', 'Use Promises and async/await'],
        tags: ['javascript', 'programming', 'es6', 'dom'],
        content: `# JavaScript Basics

JavaScript is the programming language of the web — it adds interactivity, logic, and dynamic behavior to pages.

## Syllabus
1. Variables & Data Types
2. Operators & Control Flow
3. Functions & Scope
4. Arrays & Array Methods
5. Objects & Destructuring
6. DOM Manipulation
7. Events & Event Handling
8. Promises & Async/Await
9. ES6+ Features

## 1. Variables & Data Types
\\\`\\\`\\\`javascript
// Variable declarations
let name = "Alice";         // mutable
const age = 25;             // immutable
// var is legacy — avoid it

// Data types
const str = "Hello";          // String
const num = 42;               // Number
const bool = true;            // Boolean
const arr = [1, 2, 3];        // Array
const obj = { key: "value" }; // Object
const nothing = null;         // Null
let undef;                    // Undefined

// Template literals
const greeting = \\\`Hello, \\\${name}! You are \\\${age} years old.\\\`;
\\\`\\\`\\\`

## 2. Control Flow
\\\`\\\`\\\`javascript
// Conditionals
if (age >= 18) {
  console.log("Adult");
} else if (age >= 13) {
  console.log("Teenager");
} else {
  console.log("Child");
}

// Ternary
const status = age >= 18 ? "adult" : "minor";

// Switch
switch (role) {
  case "admin": /* ... */ break;
  case "user":  /* ... */ break;
  default:      /* ... */
}

// Loops
for (let i = 0; i < 5; i++) { console.log(i); }
for (const item of array) { console.log(item); }
while (condition) { /* ... */ }
\\\`\\\`\\\`

## 3. Functions
\\\`\\\`\\\`javascript
// Function declaration
function greet(name) {
  return \\\`Hello, \\\${name}!\\\`;
}

// Arrow function
const add = (a, b) => a + b;

// Default parameters
const power = (base, exp = 2) => base ** exp;

// Rest parameters
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);

// Closures
function counter() {
  let count = 0;
  return () => ++count;
}
\\\`\\\`\\\`

## 4. Arrays
\\\`\\\`\\\`javascript
const nums = [1, 2, 3, 4, 5];

// Functional array methods
nums.map(n => n * 2);           // [2, 4, 6, 8, 10]
nums.filter(n => n % 2 === 0);  // [2, 4]
nums.reduce((acc, n) => acc + n, 0); // 15
nums.find(n => n > 3);          // 4
nums.some(n => n > 4);          // true
nums.every(n => n > 0);         // true

// Spread & destructuring
const [first, ...rest] = nums;
const merged = [...arr1, ...arr2];
\\\`\\\`\\\`

## 5. Objects
\\\`\\\`\\\`javascript
const person = {
  name: "Alice",
  age: 25,
  greet() { return \\\`Hi, I'm \\\${this.name}\\\`; }
};

// Destructuring
const { name, age } = person;

// Spread
const updated = { ...person, age: 26 };

// Optional chaining
const city = user?.address?.city ?? "Unknown";
\\\`\\\`\\\`

## 6. DOM Manipulation
\\\`\\\`\\\`javascript
// Selecting elements
const el = document.querySelector(".card");
const items = document.querySelectorAll("li");

// Modifying
el.textContent = "Updated!";
el.classList.add("active");
el.style.color = "blue";

// Creating elements
const div = document.createElement("div");
div.innerHTML = "<p>New content</p>";
document.body.appendChild(div);
\\\`\\\`\\\`

## 7. Event Handling
\\\`\\\`\\\`javascript
button.addEventListener("click", (e) => {
  e.preventDefault();
  console.log("Clicked!", e.target);
});

// Event delegation
document.querySelector("ul").addEventListener("click", (e) => {
  if (e.target.tagName === "LI") {
    e.target.classList.toggle("done");
  }
});
\\\`\\\`\\\`

## 8. Async Programming
\\\`\\\`\\\`javascript
// Promises
fetch("/api/data")
  .then(res => res.json())
  .then(data => console.log(data))
  .catch(err => console.error(err));

// Async/Await
async function loadData() {
  try {
    const res = await fetch("/api/data");
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed:", err);
  }
}

// Parallel requests
const [users, posts] = await Promise.all([
  fetch("/api/users").then(r => r.json()),
  fetch("/api/posts").then(r => r.json())
]);
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'Array Methods Chain', language: 'javascript', code: 'const students = [\n  { name: "Alice", score: 85 },\n  { name: "Bob", score: 42 },\n  { name: "Carol", score: 91 }\n];\n\nconst honors = students\n  .filter(s => s.score >= 80)\n  .map(s => `${s.name}: ${s.score}%`)\n  .join(", ");\n\nconsole.log(honors); // "Alice: 85%, Carol: 91%"' },
            { title: 'Fetch API Example', language: 'javascript', code: 'async function getUser(id) {\n  const res = await fetch(`/api/users/${id}`);\n  if (!res.ok) throw new Error("User not found");\n  return res.json();\n}\n\ntry {\n  const user = await getUser(1);\n  console.log(user.name);\n} catch (err) {\n  console.error(err.message);\n}' }
        ]
    },
    {
        title: 'React Fundamentals',
        topic: 'react', difficulty: 'intermediate', order: 4,
        description: 'Build modern UIs with React — components, hooks, state management, routing, and data fetching.',
        estimatedMinutes: 75,
        objectives: ['Create functional components', 'Manage state with useState and useReducer', 'Handle side effects with useEffect', 'Implement client-side routing', 'Fetch and display API data'],
        tags: ['react', 'frontend', 'hooks', 'components', 'spa'],
        content: `# React Fundamentals

React is a JavaScript library for building interactive user interfaces using reusable components and a virtual DOM.

## Syllabus
1. Components & JSX
2. Props — Passing Data
3. State with useState
4. Side Effects with useEffect
5. Event Handling
6. Conditional Rendering
7. Lists & Keys
8. Forms — Controlled Components
9. useContext for Global State
10. Custom Hooks
11. React Router

## 1. Components & JSX
\\\`\\\`\\\`jsx
function Welcome({ name }) {
  return (
    <div className="card">
      <h1>Hello, {name}!</h1>
      <p>Welcome to React.</p>
    </div>
  );
}

// Usage: <Welcome name="Alice" />
\\\`\\\`\\\`

## 2. Props
\\\`\\\`\\\`jsx
function UserCard({ name, role, avatar }) {
  return (
    <div className="user-card">
      <img src={avatar} alt={name} />
      <h3>{name}</h3>
      <span className="badge">{role}</span>
    </div>
  );
}

// Children prop
function Card({ children, title }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
\\\`\\\`\\\`

## 3. State
\\\`\\\`\\\`jsx
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(c => c + 1)}>+</button>
      <button onClick={() => setCount(c => c - 1)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
\\\`\\\`\\\`

## 4. Side Effects
\\\`\\\`\\\`jsx
import { useState, useEffect } from 'react';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(\\\`/api/users/\\\${userId}\\\`)
      .then(res => res.json())
      .then(data => { setUser(data); setLoading(false); });
  }, [userId]); // re-run when userId changes

  if (loading) return <p>Loading...</p>;
  return <h1>{user.name}</h1>;
}
\\\`\\\`\\\`

## 5. Conditional Rendering
\\\`\\\`\\\`jsx
function Dashboard({ user }) {
  if (!user) return <LoginPrompt />;

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      {user.isAdmin && <AdminPanel />}
      {user.notifications.length > 0 ? (
        <NotificationList items={user.notifications} />
      ) : (
        <p>No new notifications</p>
      )}
    </div>
  );
}
\\\`\\\`\\\`

## 6. Lists & Keys
\\\`\\\`\\\`jsx
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id} className={todo.done ? "done" : ""}>
          {todo.text}
        </li>
      ))}
    </ul>
  );
}
\\\`\\\`\\\`

## 7. Forms
\\\`\\\`\\\`jsx
function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search..."
      />
      <button type="submit">Search</button>
    </form>
  );
}
\\\`\\\`\\\`

## 8. Custom Hooks
\\\`\\\`\\\`jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(url)
      .then(res => res.json())
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
}

// Usage
function Posts() {
  const { data, loading } = useFetch("/api/posts");
  if (loading) return <Spinner />;
  return data.map(p => <PostCard key={p.id} post={p} />);
}
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'Todo App Component', language: 'jsx', code: 'function TodoApp() {\n  const [todos, setTodos] = useState([]);\n  const [input, setInput] = useState("");\n\n  const addTodo = () => {\n    if (!input.trim()) return;\n    setTodos([...todos, { id: Date.now(), text: input, done: false }]);\n    setInput("");\n  };\n\n  const toggle = (id) => {\n    setTodos(todos.map(t =>\n      t.id === id ? { ...t, done: !t.done } : t\n    ));\n  };\n\n  return (\n    <div>\n      <input value={input} onChange={e => setInput(e.target.value)} />\n      <button onClick={addTodo}>Add</button>\n      <ul>\n        {todos.map(t => (\n          <li key={t.id}\n            onClick={() => toggle(t.id)}\n            style={{ textDecoration: t.done ? "line-through" : "none" }}>\n            {t.text}\n          </li>\n        ))}\n      </ul>\n    </div>\n  );\n}' },
            { title: 'useFetch Custom Hook', language: 'jsx', code: 'function useFetch(url) {\n  const [data, setData] = useState(null);\n  const [loading, setLoading] = useState(true);\n\n  useEffect(() => {\n    let cancelled = false;\n    fetch(url)\n      .then(r => r.json())\n      .then(d => { if (!cancelled) setData(d); });\n      .finally(() => { if (!cancelled) setLoading(false); });\n    return () => { cancelled = true; };\n  }, [url]);\n\n  return { data, loading };\n}' }
        ]
    },
    {
        title: 'Node.js Essentials',
        topic: 'nodejs', difficulty: 'intermediate', order: 5,
        description: 'Server-side JavaScript — modules, file system, streams, HTTP servers, and NPM ecosystem.',
        estimatedMinutes: 60,
        objectives: ['Understand the Node.js event loop', 'Use CommonJS and ES modules', 'Work with the file system and streams', 'Build HTTP servers', 'Manage packages with NPM'],
        tags: ['nodejs', 'backend', 'server', 'npm'],
        content: `# Node.js Essentials

Node.js lets you run JavaScript outside the browser — on servers, CLIs, and IoT devices. It uses Chrome's V8 engine and a non-blocking event loop.

## Syllabus
1. Node.js Architecture & Event Loop
2. Modules — CommonJS & ES Modules
3. NPM & Package Management
4. File System (fs)
5. Path & OS Modules
6. HTTP Module — Building Servers
7. Streams & Buffers
8. Environment Variables
9. Error Handling

## 1. Event Loop
Node.js runs single-threaded but handles I/O asynchronously:
- **Call Stack** — executes sync code
- **Event Queue** — queues callbacks
- **Event Loop** — moves callbacks from queue to stack

## 2. Modules
\\\`\\\`\\\`javascript
// CommonJS
const { readFile } = require('fs');
module.exports = { myFunction };

// ES Modules (package.json: "type": "module")
import { readFile } from 'fs/promises';
export const myFunction = () => {};
\\\`\\\`\\\`

## 3. NPM
\\\`\\\`\\\`bash
npm init -y                    # Create package.json
npm install express            # Install dependency
npm install -D nodemon         # Dev dependency
npm run dev                    # Run script
\\\`\\\`\\\`

## 4. File System
\\\`\\\`\\\`javascript
const fs = require('fs/promises');

// Read file
const data = await fs.readFile('config.json', 'utf8');
const config = JSON.parse(data);

// Write file
await fs.writeFile('output.txt', 'Hello World');

// Read directory
const files = await fs.readdir('./src');
\\\`\\\`\\\`

## 5. HTTP Server
\\\`\\\`\\\`javascript
const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/api/hello' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Hello!' }));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

server.listen(3000, () => console.log('Server on :3000'));
\\\`\\\`\\\`

## 6. Streams
\\\`\\\`\\\`javascript
const fs = require('fs');

// Pipe a file to response (efficient for large files)
const readStream = fs.createReadStream('large-file.csv');
readStream.pipe(res);

// Transform stream
readStream.on('data', chunk => {
  console.log('Received', chunk.length, 'bytes');
});
\\\`\\\`\\\`

## 7. Environment Variables
\\\`\\\`\\\`javascript
require('dotenv').config();
const PORT = process.env.PORT || 3000;
const DB_URI = process.env.MONGODB_URI;
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'REST API Server', language: 'javascript', code: 'const http = require("http");\nlet todos = [];\nlet id = 0;\n\nconst server = http.createServer((req, res) => {\n  res.setHeader("Content-Type", "application/json");\n\n  if (req.method === "GET" && req.url === "/todos") {\n    res.end(JSON.stringify(todos));\n  } else if (req.method === "POST" && req.url === "/todos") {\n    let body = "";\n    req.on("data", chunk => body += chunk);\n    req.on("end", () => {\n      const todo = { id: ++id, ...JSON.parse(body) };\n      todos.push(todo);\n      res.statusCode = 201;\n      res.end(JSON.stringify(todo));\n    });\n  } else {\n    res.statusCode = 404;\n    res.end(JSON.stringify({ error: "Not found" }));\n  }\n});\n\nserver.listen(3000);' },
            { title: 'File Utilities', language: 'javascript', code: 'const fs = require("fs/promises");\nconst path = require("path");\n\nasync function listFiles(dir) {\n  const entries = await fs.readdir(dir, { withFileTypes: true });\n  const files = [];\n  for (const entry of entries) {\n    const full = path.join(dir, entry.name);\n    if (entry.isDirectory()) {\n      files.push(...await listFiles(full));\n    } else {\n      const stat = await fs.stat(full);\n      files.push({ name: entry.name, size: stat.size });\n    }\n  }\n  return files;\n}' }
        ]
    }
];
module.exports = moreL;
