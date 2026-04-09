require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Lesson = require('../models/Lesson');
const Exercise = require('../models/Exercise');
const Project = require('../models/Project');
const lessonsData = require('./allLessons');

const exercises = [
    { topic: 'html', title: 'Build a Profile Card', description: 'Create an HTML profile card with an image, name, bio, and social links.', difficulty: 'beginner', starterCode: '<!DOCTYPE html>\n<html>\n<head><title>Profile Card</title></head>\n<body>\n  <!-- Create your profile card here -->\n</body>\n</html>', hints: ['Use <img> for the photo', 'Use <h2> for the name', 'Use <a> for social links'], language: 'html' },
    { topic: 'css', title: 'Style a Navigation Bar', description: 'Create a responsive navigation bar using CSS Flexbox.', difficulty: 'beginner', starterCode: '/* Style the navigation bar */\nnav {\n  /* Add your styles */\n}', hints: ['Use display: flex', 'Use justify-content: space-between', 'Add hover effects'], language: 'css' },
    { topic: 'javascript', title: 'Array Filter & Map', description: 'Write a function that takes an array of numbers, filters out odd numbers, and doubles the remaining even numbers.', difficulty: 'beginner', starterCode: 'function processNumbers(numbers) {\n  // Your code here\n}', hints: ['Use .filter() to get even numbers', 'Use .map() to double them', 'Chain the methods together'], language: 'javascript' },
    { topic: 'react', title: 'Counter Component', description: 'Build a React counter component with increment, decrement, and reset buttons.', difficulty: 'intermediate', starterCode: 'function Counter() {\n  // Use useState hook\n  return (\n    <div>\n      {/* Your JSX here */}\n    </div>\n  );\n}', hints: ['Import useState from react', 'Create state for count', 'Add onClick handlers'], language: 'jsx' },
    { topic: 'nodejs', title: 'File Reader', description: 'Write a Node.js script that reads a text file and counts the number of words.', difficulty: 'intermediate', starterCode: 'const fs = require("fs");\n\nfunction countWords(filename) {\n  // Your code here\n}', hints: ['Use fs.readFileSync or fs.readFile', 'Split the content by spaces', 'Return the length of the array'], language: 'javascript' },
    { topic: 'expressjs', title: 'Todo API', description: 'Build a simple in-memory Todo REST API with GET, POST, and DELETE endpoints.', difficulty: 'intermediate', starterCode: 'const express = require("express");\nconst app = express();\napp.use(express.json());\n\nlet todos = [];\n\n// Add your routes here\n\napp.listen(3000);', hints: ['Use app.get, app.post, app.delete', 'Store todos in the array', 'Use req.params for delete'], language: 'javascript' }
];

const projects = [
    { title: 'Personal Portfolio Website', description: 'Build a responsive portfolio website showcasing your skills, projects, and contact info.', topic: 'html', difficulty: 'beginner', features: ['Responsive design', 'Project gallery', 'Contact form', 'About section'], steps: ['Design the layout', 'Create HTML structure', 'Style with CSS', 'Add JavaScript interactions', 'Deploy to GitHub Pages'], techStack: ['HTML', 'CSS', 'JavaScript'], estimatedHours: 8 },
    { title: 'Task Manager App', description: 'Full-stack task management application with user authentication and CRUD operations.', topic: 'react', difficulty: 'intermediate', features: ['User auth', 'Create/edit/delete tasks', 'Filter by status', 'Due dates', 'Priority levels'], steps: ['Set up React frontend', 'Build Express API', 'Connect MongoDB', 'Add authentication', 'Deploy'], techStack: ['React', 'Node.js', 'Express', 'MongoDB'], estimatedHours: 20 },
    { title: 'Real-Time Chat Application', description: 'Build a real-time chat app with rooms, direct messages, and online status.', topic: 'nodejs', difficulty: 'advanced', features: ['Real-time messaging', 'Chat rooms', 'User presence', 'Message history', 'File sharing'], steps: ['Set up Socket.io server', 'Build React chat UI', 'Implement rooms', 'Add authentication', 'Store messages in DB'], techStack: ['React', 'Node.js', 'Socket.io', 'MongoDB'], estimatedHours: 30 }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-tutor');
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Promise.all([Lesson.deleteMany({}), Exercise.deleteMany({}), Project.deleteMany({})]);
        console.log('🗑️  Cleared existing data');

        // Insert lessons
        const insertedLessons = await Lesson.insertMany(lessonsData);
        console.log(`📚 Inserted ${insertedLessons.length} lessons`);

        // Insert exercises with lesson references
        const exercisesWithRefs = exercises.map(ex => {
            const lesson = insertedLessons.find(l => l.topic === ex.topic);
            return { ...ex, lessonId: lesson?._id };
        });
        const insertedExercises = await Exercise.insertMany(exercisesWithRefs);
        console.log(`✏️  Inserted ${insertedExercises.length} exercises`);

        // Insert projects
        const insertedProjects = await Project.insertMany(projects);
        console.log(`🏗️  Inserted ${insertedProjects.length} projects`);

        console.log('\n✅ Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error);
        process.exit(1);
    }
}

seed();
