import React from "react";

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const contactItems = (personalInfo) =>
  [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.github,
  ].filter(hasText);

function ResumeSection({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="border-b border-slate-300 pb-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-700">
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function ResumePreview({ resume }) {
  const personalInfo = resume.personalInfo || {};
  const contact = contactItems(personalInfo);
  const hasExperience = resume.experience?.some(
    (item) =>
      hasText(item.role) ||
      hasText(item.company) ||
      item.bullets?.some(hasText)
  );
  const hasEducation = resume.education?.some(
    (item) => hasText(item.institution) || hasText(item.degree)
  );
  const hasProjects = resume.projects?.some(
    (item) =>
      hasText(item.name) ||
      hasText(item.description) ||
      item.techStack?.some(hasText)
  );
  const hasContent =
    hasText(personalInfo.summary) ||
    resume.skills?.some(hasText) ||
    hasExperience ||
    hasEducation ||
    hasProjects;

  return (
    <article className="resume-sheet mx-auto min-h-[1056px] w-full max-w-[816px] rounded-sm bg-white px-8 py-10 text-[13px] leading-[1.55] text-slate-800 shadow-xl shadow-slate-300/50 sm:px-12 sm:py-14">
      <header className="border-b-2 border-slate-800 pb-4">
        {hasText(personalInfo.fullName) ? (
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-950">
            {personalInfo.fullName}
          </h1>
        ) : (
          <h1 className="screen-only text-3xl font-bold leading-tight tracking-tight text-slate-300">
            Your Name
          </h1>
        )}
        {contact.length > 0 && (
          <p className="mt-2 flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-slate-600">
            {contact.map((item, index) => (
              <React.Fragment key={`${item}-${index}`}>
                {index > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </p>
        )}
      </header>

      {hasText(personalInfo.summary) && (
        <ResumeSection title="Professional Summary">
          <p className="whitespace-pre-line">{personalInfo.summary}</p>
        </ResumeSection>
      )}

      {resume.experience?.length > 0 && (
        <ResumeSection title="Experience">
          <div className="space-y-4">
            {resume.experience.map((item, index) => {
              const dateRange = [item.startDate, item.endDate]
                .filter(hasText)
                .join(" – ");
              return (
                <section
                  className="resume-entry"
                  key={`${item.company}-${item.role}-${index}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-bold text-slate-900">
                      {[item.role, item.company].filter(hasText).join(" | ")}
                    </h3>
                    {dateRange && (
                      <p className="text-[11px] font-medium text-slate-600">
                        {dateRange}
                      </p>
                    )}
                  </div>
                  {item.bullets?.some(hasText) && (
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {item.bullets.filter(hasText).map((bullet, bulletIndex) => (
                        <li key={`${bullet}-${bulletIndex}`}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </ResumeSection>
      )}

      {resume.education?.some(
        (item) => hasText(item.institution) || hasText(item.degree)
      ) && (
        <ResumeSection title="Education">
          <div className="space-y-3">
            {resume.education
              .filter(
                (item) => hasText(item.institution) || hasText(item.degree)
              )
              .map((item, index) => (
                <div
                  className="resume-entry"
                  key={`${item.institution}-${item.degree}-${index}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="font-bold text-slate-900">
                      {[item.degree, item.institution]
                        .filter(hasText)
                        .join(" | ")}
                    </h3>
                    <p className="text-[11px] text-slate-600">
                      {[item.year, item.score].filter(hasText).join(" | ")}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </ResumeSection>
      )}

      {resume.skills?.some(hasText) && (
        <ResumeSection title="Skills">
          <p>{resume.skills.filter(hasText).join(" · ")}</p>
        </ResumeSection>
      )}

      {resume.projects?.some(
        (item) =>
          hasText(item.name) ||
          hasText(item.description) ||
          item.techStack?.some(hasText)
      ) && (
        <ResumeSection title="Projects">
          <div className="space-y-3">
            {resume.projects
              .filter(
                (item) =>
                  hasText(item.name) ||
                  hasText(item.description) ||
                  item.techStack?.some(hasText)
              )
              .map((project, index) => (
                <section
                  className="resume-entry"
                  key={`${project.name}-${index}`}
                >
                  <h3 className="font-bold text-slate-900">
                    {project.name}
                    {hasText(project.link) && (
                      <span className="ml-2 text-[11px] font-normal text-slate-600">
                        {project.link}
                      </span>
                    )}
                  </h3>
                  {project.techStack?.some(hasText) && (
                    <p className="text-[11px] text-slate-600">
                      {project.techStack.filter(hasText).join(" · ")}
                    </p>
                  )}
                  {hasText(project.description) && (
                    <p className="mt-1 whitespace-pre-line">
                      {project.description}
                    </p>
                  )}
                </section>
              ))}
          </div>
        </ResumeSection>
      )}

      {!hasContent && (
        <p className="screen-only mt-8 rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-xs text-slate-400">
          Add details in the editor and they&apos;ll appear here.
        </p>
      )}
    </article>
  );
}
