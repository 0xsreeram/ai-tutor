const moreL2 = [
    {
        title: 'Express.js API Development',
        topic: 'expressjs', difficulty: 'intermediate', order: 6,
        description: 'Build production-ready REST APIs with Express — routing, middleware, validation, error handling, and authentication.',
        estimatedMinutes: 60,
        objectives: ['Set up an Express server', 'Create RESTful routes', 'Write custom middleware', 'Handle errors properly', 'Add JWT authentication'],
        tags: ['express', 'api', 'rest', 'middleware', 'jwt'],
        content: `# Express.js API Development

Express is a minimal, flexible Node.js framework for building web applications and RESTful APIs.

## Syllabus
1. Setup & Basic Routing
2. Route Parameters & Query Strings
3. Middleware — Built-in & Custom
4. Request Body Parsing
5. Error Handling
6. Router Modules
7. Authentication with JWT
8. Validation & Sanitization
9. CORS & Security

## 1. Setup
\\\`\\\`\\\`javascript
const express = require('express');
const app = express();
app.use(express.json());

app.listen(3000, () => console.log('Server on :3000'));
\\\`\\\`\\\`

## 2. RESTful Routes
\\\`\\\`\\\`javascript
// GET — list all
app.get('/api/users', async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// GET — single
app.get('/api/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  res.json(user);
});

// POST — create
app.post('/api/users', async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json(user);
});

// PUT — update
app.put('/api/users/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
});

// DELETE
app.delete('/api/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.status(204).end();
});
\\\`\\\`\\\`

## 3. Middleware
\\\`\\\`\\\`javascript
// Built-in
app.use(express.json());
app.use(express.static('public'));

// Custom logger
const logger = (req, res, next) => {
  console.log(\\\`\\\${req.method} \\\${req.url}\\\`);
  next();
};
app.use(logger);

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
};
\\\`\\\`\\\`

## 4. Error Handling
\\\`\\\`\\\`javascript
// Async error wrapper
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.get('/api/users', asyncHandler(async (req, res) => {
  const users = await User.find();
  res.json(users);
}));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});
\\\`\\\`\\\`

## 5. Router Modules
\\\`\\\`\\\`javascript
// routes/users.js
const router = require('express').Router();
router.get('/', getUsers);
router.post('/', createUser);
module.exports = router;

// server.js
app.use('/api/users', require('./routes/users'));
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'Full CRUD API', language: 'javascript', code: 'const express = require("express");\nconst app = express();\napp.use(express.json());\n\nlet items = [];\nlet id = 0;\n\napp.get("/items", (req, res) => res.json(items));\n\napp.post("/items", (req, res) => {\n  const item = { id: ++id, ...req.body };\n  items.push(item);\n  res.status(201).json(item);\n});\n\napp.put("/items/:id", (req, res) => {\n  const idx = items.findIndex(i => i.id === +req.params.id);\n  if (idx === -1) return res.status(404).json({ error: "Not found" });\n  items[idx] = { ...items[idx], ...req.body };\n  res.json(items[idx]);\n});\n\napp.delete("/items/:id", (req, res) => {\n  items = items.filter(i => i.id !== +req.params.id);\n  res.status(204).end();\n});\n\napp.listen(3000);' },
            { title: 'JWT Auth Middleware', language: 'javascript', code: 'const jwt = require("jsonwebtoken");\n\n// Login route\napp.post("/login", async (req, res) => {\n  const user = await User.findOne({ email: req.body.email });\n  if (!user) return res.status(401).json({ error: "Invalid credentials" });\n  \n  const valid = await bcrypt.compare(req.body.password, user.password);\n  if (!valid) return res.status(401).json({ error: "Invalid credentials" });\n  \n  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });\n  res.json({ token, user: { name: user.name, email: user.email } });\n});\n\n// Protected route\napp.get("/profile", auth, async (req, res) => {\n  const user = await User.findById(req.user.userId);\n  res.json(user);\n});' }
        ]
    },
    {
        title: 'MongoDB & Databases',
        topic: 'databases', difficulty: 'intermediate', order: 7,
        description: 'Data modeling with MongoDB and Mongoose — schemas, queries, indexing, aggregation, and relationships.',
        estimatedMinutes: 60,
        objectives: ['Design document schemas', 'Perform CRUD with Mongoose', 'Create indexes for performance', 'Use the aggregation pipeline', 'Model relationships (references & embedding)'],
        tags: ['mongodb', 'mongoose', 'database', 'nosql', 'aggregation'],
        content: `# MongoDB & Databases

MongoDB is a NoSQL document database — it stores data as flexible JSON-like documents instead of rows and columns.

## Syllabus
1. SQL vs NoSQL
2. MongoDB Setup & Connection
3. Mongoose Schemas & Models
4. CRUD Operations
5. Queries & Operators
6. Indexes
7. Relationships — Embedding vs References
8. Aggregation Pipeline
9. Data Validation

## 1. SQL vs NoSQL
| Feature | SQL (PostgreSQL) | NoSQL (MongoDB) |
|---------|-----------------|-----------------|
| Structure | Tables + rows | Collections + documents |
| Schema | Fixed | Flexible |
| Joins | Native | \\\`$lookup\\\` or embedding |
| Scaling | Vertical | Horizontal |

## 2. Connection
\\\`\\\`\\\`javascript
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});
\\\`\\\`\\\`

## 3. Schemas
\\\`\\\`\\\`javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  age: { type: Number, min: 0, max: 120 },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  posts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }]
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
\\\`\\\`\\\`

## 4. CRUD
\\\`\\\`\\\`javascript
// Create
const user = await User.create({ name: 'Alice', email: 'alice@mail.com' });

// Read
const all = await User.find();
const one = await User.findById(id);
const filtered = await User.find({ role: 'admin' });

// Update
await User.findByIdAndUpdate(id, { name: 'Bob' }, { new: true });

// Delete
await User.findByIdAndDelete(id);
\\\`\\\`\\\`

## 5. Query Operators
\\\`\\\`\\\`javascript
// Comparison
await User.find({ age: { $gte: 18, $lte: 65 } });

// Logical
await User.find({ $or: [{ role: 'admin' }, { age: { $gt: 30 } }] });

// String search
await User.find({ name: { $regex: /alice/i } });

// Projection, sort, limit
await User.find().select('name email').sort('-createdAt').limit(10);
\\\`\\\`\\\`

## 6. Indexes
\\\`\\\`\\\`javascript
userSchema.index({ email: 1 });                    // Single field
userSchema.index({ name: 'text', bio: 'text' });   // Text index
userSchema.index({ location: '2dsphere' });        // Geospatial
\\\`\\\`\\\`

## 7. Relationships
\\\`\\\`\\\`javascript
// Embedding (denormalized)
const postSchema = new Schema({
  title: String,
  comments: [{ user: String, text: String, date: Date }]
});

// References (normalized)
const postSchema = new Schema({
  title: String,
  author: { type: Schema.Types.ObjectId, ref: 'User' }
});

// Populate
const post = await Post.findById(id).populate('author', 'name email');
\\\`\\\`\\\`

## 8. Aggregation
\\\`\\\`\\\`javascript
const stats = await Order.aggregate([
  { $match: { status: 'completed' } },
  { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  { $sort: { total: -1 } },
  { $limit: 5 }
]);
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'Mongoose Schema + CRUD', language: 'javascript', code: 'const mongoose = require("mongoose");\n\nconst productSchema = new mongoose.Schema({\n  name: { type: String, required: true },\n  price: { type: Number, min: 0 },\n  category: { type: String, enum: ["electronics", "books", "clothing"] },\n  inStock: { type: Boolean, default: true },\n  tags: [String]\n}, { timestamps: true });\n\nconst Product = mongoose.model("Product", productSchema);\n\n// Usage\nconst laptop = await Product.create({ name: "Laptop", price: 999, category: "electronics" });\nconst cheap = await Product.find({ price: { $lt: 50 } }).sort("price");\nawait Product.findByIdAndUpdate(laptop._id, { price: 899 });' },
            { title: 'Aggregation Pipeline', language: 'javascript', code: 'const salesReport = await Order.aggregate([\n  { $match: { date: { $gte: new Date("2024-01-01") } } },\n  { $group: {\n    _id: { $month: "$date" },\n    revenue: { $sum: "$total" },\n    orders: { $sum: 1 },\n    avgOrder: { $avg: "$total" }\n  }},\n  { $sort: { _id: 1 } },\n  { $project: {\n    month: "$_id",\n    revenue: { $round: ["$revenue", 2] },\n    orders: 1,\n    avgOrder: { $round: ["$avgOrder", 2] }\n  }}\n]);' }
        ]
    },
    {
        title: 'Git & GitHub',
        topic: 'git', difficulty: 'beginner', order: 8,
        description: 'Version control mastery — commits, branches, merging, rebasing, pull requests, and team collaboration.',
        estimatedMinutes: 45,
        objectives: ['Initialize and manage Git repos', 'Branch, merge, and resolve conflicts', 'Use pull requests for collaboration', 'Write meaningful commit messages', 'Understand Git workflows (feature branch, GitFlow)'],
        tags: ['git', 'github', 'version-control', 'collaboration'],
        content: `# Git & GitHub

Git is a distributed version control system. GitHub is a platform for hosting repositories and collaborating on code.

## Syllabus
1. Git Concepts — Repository, Commit, Branch
2. Basic Commands
3. Branching Strategies
4. Merging & Conflict Resolution
5. Rebasing
6. Stashing
7. GitHub Workflow & Pull Requests
8. Commit Message Conventions
9. Git Hooks & CI/CD

## 1. Git Concepts
- **Repository** — project folder tracked by Git
- **Commit** — a snapshot of changes
- **Branch** — an independent line of development
- **Remote** — a shared repository (GitHub)

## 2. Basic Commands
\\\`\\\`\\\`bash
git init                        # Initialize repo
git clone <url>                 # Clone remote repo
git status                      # Check working directory
git add .                       # Stage all changes
git commit -m "feat: add login" # Commit with message
git log --oneline --graph       # Visual history
git diff                        # Show unstaged changes
\\\`\\\`\\\`

## 3. Branching
\\\`\\\`\\\`bash
git branch                      # List branches
git branch feature/auth         # Create branch
git checkout feature/auth       # Switch branch
git checkout -b feature/auth    # Create + switch
git branch -d feature/auth      # Delete branch
\\\`\\\`\\\`

## 4. Merging
\\\`\\\`\\\`bash
git checkout main
git merge feature/auth          # Merge branch into main

# If conflicts arise:
# 1. Open conflicted files
# 2. Resolve the <<<< ==== >>>> markers
# 3. git add <resolved-file>
# 4. git commit
\\\`\\\`\\\`

## 5. Rebasing
\\\`\\\`\\\`bash
git checkout feature/auth
git rebase main                 # Replay commits on top of main
# Cleaner history than merge
\\\`\\\`\\\`

## 6. Stashing
\\\`\\\`\\\`bash
git stash                       # Save uncommitted changes
git stash list                  # List stashes
git stash pop                   # Apply latest stash
git stash drop                  # Delete latest stash
\\\`\\\`\\\`

## 7. GitHub PR Workflow
1. Fork the repository
2. Clone your fork locally
3. Create a feature branch
4. Make changes and commit
5. Push to your fork
6. Open a Pull Request
7. Code review and discussion
8. Merge after approval

## 8. Commit Messages
Follow Conventional Commits:
\\\`\\\`\\\`
feat: add user registration
fix: resolve login redirect bug
docs: update API documentation
refactor: simplify auth middleware
test: add unit tests for user service
chore: update dependencies
\\\`\\\`\\\``,
        codeExamples: [
            { title: 'Feature Branch Workflow', language: 'bash', code: '# Start new feature\ngit checkout main\ngit pull origin main\ngit checkout -b feature/user-profile\n\n# Make changes\ngit add .\ngit commit -m "feat: add user profile page"\ngit commit -m "feat: add avatar upload"\n\n# Push and create PR\ngit push origin feature/user-profile\n# Open Pull Request on GitHub\n\n# After PR is merged\ngit checkout main\ngit pull origin main\ngit branch -d feature/user-profile' },
            { title: 'Undoing Changes', language: 'bash', code: '# Undo unstaged changes\ngit checkout -- filename.js\n\n# Unstage a file\ngit reset HEAD filename.js\n\n# Undo last commit (keep changes)\ngit reset --soft HEAD~1\n\n# Undo last commit (discard changes)\ngit reset --hard HEAD~1\n\n# Revert a pushed commit (safe)\ngit revert <commit-hash>' }
        ]
    },
    {
        title: 'System Design Basics',
        topic: 'system-design', difficulty: 'advanced', order: 9,
        description: 'Design scalable systems — load balancing, caching, databases, message queues, microservices, and real-world architectures.',
        estimatedMinutes: 75,
        objectives: ['Design scalable web architectures', 'Choose between SQL and NoSQL', 'Implement caching strategies', 'Understand load balancing and CDNs', 'Apply common design patterns'],
        tags: ['system-design', 'architecture', 'scalability', 'microservices'],
        content: `# System Design Basics

System design is the process of defining the architecture, components, and data flow of a system to meet specific requirements.

## Syllabus
1. System Design Process
2. Scalability — Vertical vs Horizontal
3. Load Balancing
4. Caching — Redis, CDN, Browser
5. Database Design — SQL vs NoSQL
6. Message Queues & Event-Driven Architecture
7. Microservices vs Monolith
8. API Design (REST, GraphQL)
9. Real-World Case Studies

## 1. Design Process
1. **Clarify** requirements and constraints
2. **Estimate** scale (users, requests/sec, storage)
3. **Design** high-level architecture
4. **Deep dive** into components
5. **Discuss** trade-offs and bottlenecks

## 2. Scalability
- **Vertical** — bigger machine (CPU, RAM)
- **Horizontal** — more machines behind a load balancer
- **Database scaling** — read replicas, sharding

## 3. Load Balancing
Distributes traffic across multiple servers:
- **Round Robin** — equal rotation
- **Least Connections** — route to least busy server
- **IP Hash** — sticky sessions
- Tools: Nginx, AWS ALB, HAProxy

## 4. Caching
\\\`\\\`\\\`
Client → CDN → App Server → Redis Cache → Database

Cache-aside pattern:
1. Check cache for data
2. If cache miss, query database
3. Store result in cache
4. Return to client
\\\`\\\`\\\`

## 5. Database Design
| Decision | SQL | NoSQL |
|----------|-----|-------|
| ACID transactions | ✅ | Partial |
| Schema flexibility | ❌ | ✅ |
| Complex joins | ✅ | ❌ |
| Horizontal scale | Hard | Easy |

**When to use SQL:** Banking, e-commerce with complex relationships
**When to use NoSQL:** Real-time apps, IoT, content management

## 6. Message Queues
Decouple services with async communication:
- **Producers** send messages to a queue
- **Consumers** process messages independently
- Tools: RabbitMQ, Kafka, AWS SQS
- Use cases: Order processing, email sending, video encoding

## 7. Microservices
- Each service owns its data and business logic
- Services communicate via REST, gRPC, or events
- Benefits: independent deployment, team autonomy
- Challenges: distributed complexity, consistency

## 8. API Design
\\\`\\\`\\\`
REST — Resource-based URLs
  GET    /api/users          — List users
  POST   /api/users          — Create user
  GET    /api/users/:id      — Get user
  PUT    /api/users/:id      — Update user
  DELETE /api/users/:id      — Delete user

GraphQL — Query language for APIs
  query {
    user(id: "1") {
      name
      posts { title }
    }
  }
\\\`\\\`\\\`

## 9. Case Study: URL Shortener
Requirements: Shorten URLs, redirect, analytics
Architecture:
1. API server (stateless)
2. Redis for hot URL lookups
3. MongoDB for URL storage + analytics
4. CDN for static assets
5. Load balancer (Nginx)`,
        codeExamples: [
            { title: 'Redis Cache Pattern', language: 'javascript', code: 'const Redis = require("ioredis");\nconst redis = new Redis();\n\nasync function getCachedData(key, fetchFn, ttl = 3600) {\n  // Check cache\n  const cached = await redis.get(key);\n  if (cached) return JSON.parse(cached);\n\n  // Cache miss — fetch from DB\n  const data = await fetchFn();\n\n  // Store in cache with TTL\n  await redis.set(key, JSON.stringify(data), "EX", ttl);\n  return data;\n}\n\n// Usage\nconst user = await getCachedData(\n  `user:${id}`,\n  () => User.findById(id),\n  600 // 10 min TTL\n);' },
            { title: 'Rate Limiter Middleware', language: 'javascript', code: 'const rateLimit = new Map();\n\nfunction rateLimiter(limit = 100, window = 60000) {\n  return (req, res, next) => {\n    const key = req.ip;\n    const now = Date.now();\n    const record = rateLimit.get(key) || { count: 0, start: now };\n\n    if (now - record.start > window) {\n      record.count = 0;\n      record.start = now;\n    }\n\n    record.count++;\n    rateLimit.set(key, record);\n\n    if (record.count > limit) {\n      return res.status(429).json({ error: "Too many requests" });\n    }\n    next();\n  };\n}\n\napp.use(rateLimiter(100, 60000));' }
        ]
    }
];
module.exports = moreL2;
