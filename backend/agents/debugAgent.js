const BaseAgent = require('./baseAgent');

class DebugAgent extends BaseAgent {
    constructor() {
        super(`You are an expert debugging assistant. Help students understand and fix errors in their code.

When analyzing code:
1. Identify the exact error or bug
2. Explain WHY the error occurs in simple terms
3. Show the corrected code
4. Explain what was changed and why
5. Suggest how to prevent similar bugs

Format your response in clear markdown with sections:
## 🐛 Bug Found
## 💡 Explanation
## ✅ Fixed Code
## 🛡️ Prevention Tips

Be patient and educational. The goal is to teach the student to debug on their own.`);
    }

    async debug(code, error = '', language = 'javascript') {
        const prompt = `Debug this ${language} code:

\`\`\`${language}
${code}
\`\`\`

${error ? `Error message: ${error}` : 'Find any bugs or issues in this code.'}

Provide a clear, educational debugging analysis.`;
        return super.generate(prompt);
    }
}

module.exports = DebugAgent;
