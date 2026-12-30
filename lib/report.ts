import { analyze, careers, coursesFor, skills, type Profile } from "./engine";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildReadinessReportHtml(p: Profile): string {
  const { readiness, coverage, rows, plan, hours, projects } = analyze(p);
  const generated = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const candidate = p.name.trim() ? esc(p.name.trim()) : "Candidate";
  const role = esc(careers[p.career]);

  const skillRows = rows
    .map((r) => {
      const s = skills[r.key];
      const status =
        r.score === null
          ? "Unassessed"
          : r.score >= r.target
            ? `${r.score}% (At target)`
            : `${r.score}% (Gap ${r.target - r.score}%)`;
      const links = coursesFor(r.key)
        .map(
          (c) =>
            `<a href="${esc(c.url)}" target="_blank" rel="noreferrer">${esc(c.title)} (${esc(c.provider)})</a>`,
        )
        .join(" · ");
      return `<tr>
        <td><strong>${esc(s.name)}</strong><br><small>${esc(s.objective)}</small></td>
        <td>${r.weight}%</td>
        <td>${r.target}%</td>
        <td>${esc(status)}</td>
        <td>${links}</td>
      </tr>`;
    })
    .join("");

  const roadmapItems = plan
    .map((step, i) => {
      const s = skills[step.key];
      const done = p.done.includes(step.key) ? "Completed" : "Pending";
      const week =
        step.start === step.end
          ? `Week ${step.start}`
          : `Weeks ${step.start}–${step.end}`;
      return `<li><strong>${i + 1}. ${esc(s.name)}</strong> (${week}, ${step.hours}h · ${done}) — ${esc(s.exercise)}</li>`;
    })
    .join("");

  const projectItems = projects
    .map(
      (proj) => `<div class="card">
        <h3>${esc(proj.title)} <small>(${esc(proj.difficulty)})</small></h3>
        <p>${esc(proj.problem)}</p>
        <p><strong>Stack:</strong> ${esc(proj.stack.join(" · "))}</p>
        <p><strong>Acceptance test:</strong> ${esc(proj.criteria)}</p>
      </div>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>SkillBridge AI — Career Readiness Report</title>
<style>
  body { font-family: Arial, sans-serif; color: #171714; background: #fcf9f1; margin: 0; padding: 32px; line-height: 1.55; }
  .wrap { max-width: 900px; margin: 0 auto; }
  header { border-bottom: 2px solid #c74616; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
  h1 { margin: 0; font-size: 28px; }
  h2 { margin: 28px 0 12px; font-size: 20px; border-bottom: 1px solid #cbc4b6; padding-bottom: 6px; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin: 18px 0; }
  .kpi { background: #f4f0e6; border: 1px solid #cbc4b6; padding: 14px; }
  .kpi strong { display: block; font-size: 26px; color: #c74616; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
  th, td { text-align: left; border-bottom: 1px solid #cbc4b6; padding: 10px 8px; vertical-align: top; }
  th { background: #f4f0e6; }
  .card { background: #f4f0e6; border: 1px solid #cbc4b6; padding: 14px; margin: 10px 0; }
  .card h3 { margin: 0 0 6px; }
  a { color: #a63911; }
  small { color: #5f5a51; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <small>SKILLBRIDGE AI · CAREER READINESS REPORT</small>
      <h1>${candidate} — ${role}</h1>
    </div>
    <small>Generated ${esc(generated)}</small>
  </header>
  <div class="kpis">
    <div class="kpi"><small>Readiness</small><strong>${readiness}%</strong></div>
    <div class="kpi"><small>Assessment Coverage</small><strong>${coverage}%</strong></div>
    <div class="kpi"><small>Remaining Study</small><strong>${hours}h</strong></div>
    <div class="kpi"><small>Weekly Pace</small><strong>${p.hours}h / wk</strong></div>
  </div>
  <h2>Competency Breakdown & Free Resources</h2>
  <table>
    <thead><tr><th>Skill</th><th>Weight</th><th>Target</th><th>Status</th><th>Resources</th></tr></thead>
    <tbody>${skillRows}</tbody>
  </table>
  <h2>Prerequisite-Aware Roadmap</h2>
  <ol>${roadmapItems || "<li>All target competencies reached.</li>"}</ol>
  <h2>Recommended Capstone Projects</h2>
  ${projectItems}
</div>
</body>
</html>`;
}

export function downloadReadinessReport(p: Profile) {
  const html = buildReadinessReportHtml(p);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `skillbridge-${p.career}-readiness-report.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
