// Merged lessons file — combines all 3 parts
const part1 = require('./lessons');
const part2 = require('./lessons_part2');
const part3 = require('./lessons_part3');

const allLessons = [...part1, ...part2, ...part3];
module.exports = allLessons;
