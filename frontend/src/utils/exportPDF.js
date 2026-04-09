// Simple PDF export for progress data — no external dependency needed
export function exportProgressPDF(stats, progress) {
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    let html = `
    <html>
    <head>
        <title>AI Tutor - Progress Report</title>
        <style>
            body { font-family: 'Inter', 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1a1a2e; max-width: 700px; margin: 0 auto; }
            h1 { color: #6366f1; border-bottom: 2px solid #6366f1; padding-bottom: 8px; }
            h2 { color: #334155; margin-top: 32px; }
            .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin: 20px 0; }
            .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; text-align: center; }
            .stat-value { font-size: 28px; font-weight: 700; color: #6366f1; }
            .stat-label { font-size: 12px; color: #64748b; margin-top: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
            th { background: #f1f5f9; font-weight: 600; color: #475569; }
            tr:last-child td { border-bottom: none; }
            .badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; }
            .completed { background: #dcfce7; color: #16a34a; }
            .in-progress { background: #fef9c3; color: #ca8a04; }
            .not-started { background: #f1f5f9; color: #94a3b8; }
            .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #94a3b8; }
        </style>
    </head>
    <body>
        <h1>📊 AI Tutor — Progress Report</h1>
        <p style="color: #64748b; font-size: 14px;">Generated on ${date}</p>

        <h2>Overview</h2>
        <div class="stats">
            <div class="stat"><div class="stat-value">${stats.completed || 0}</div><div class="stat-label">Lessons Completed</div></div>
            <div class="stat"><div class="stat-value">${stats.totalExercises || 0}</div><div class="stat-label">Exercises Done</div></div>
            <div class="stat"><div class="stat-value">${stats.averageQuizScore || 0}%</div><div class="stat-label">Average Quiz Score</div></div>
            <div class="stat"><div class="stat-value">${stats.totalTimeMinutes || 0}m</div><div class="stat-label">Time Invested</div></div>
        </div>

        <h2>Lesson Details</h2>
        <table>
            <thead>
                <tr><th>Lesson</th><th>Topic</th><th>Status</th><th>Quiz</th><th>Exercises</th></tr>
            </thead>
            <tbody>
                ${progress.map(p => `
                    <tr>
                        <td>${p.lessonId?.title || 'Lesson'}</td>
                        <td>${p.lessonId?.topic || '-'}</td>
                        <td><span class="badge ${p.status}">${p.status}</span></td>
                        <td>${p.quizScore}%</td>
                        <td>${p.exercisesCompleted}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="footer">AI Tutor • Powered by OpenRouter AI • ${date}</div>
    </body>
    </html>`;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.onload = () => {
        printWindow.print();
    };
}
