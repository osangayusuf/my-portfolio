import { experience } from "../lib/data";

export default function WorkHistory() {
  return (
    <div className="jobs">
      {experience.map((job, i) => (
        <details key={job.id} name="job" open={i === 0}>
          <summary>
            <span className="job-date">{job.date}</span>
            <span className="job-title">
              <span className="job-role">{job.role}</span>
              <span className="job-company">{job.company}</span>
            </span>
            <span className="job-toggle" aria-hidden="true" />
          </summary>
          <div className="job-body">
            <p>{job.description}</p>
            <ul>
              {job.bullets.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </details>
      ))}
    </div>
  );
}
