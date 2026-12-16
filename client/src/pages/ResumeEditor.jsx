import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Download,
  FileText,
  GraduationCap,
  LoaderCircle,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import ResumePreview from "../components/ResumePreview.jsx";
import getApiErrorMessage from "../utils/getApiErrorMessage.js";

const createEmptyResume = () => ({
  title: "Untitled Resume",
  personalInfo: {
    fullName: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    summary: "",
  },
  experience: [],
  education: [],
  skills: [],
  projects: [],
});

const normalizeResume = (resume) => {
  const empty = createEmptyResume();
  return {
    ...empty,
    ...resume,
    personalInfo: { ...empty.personalInfo, ...resume.personalInfo },
    experience: Array.isArray(resume.experience)
      ? resume.experience.map((item) => ({
          ...item,
          bullets: Array.isArray(item.bullets) ? item.bullets : [],
        }))
      : [],
    education: Array.isArray(resume.education) ? resume.education : [],
    skills: Array.isArray(resume.skills) ? resume.skills : [],
    projects: Array.isArray(resume.projects)
      ? resume.projects.map((project) => ({
          ...project,
          techStack: Array.isArray(project.techStack)
            ? project.techStack
            : [],
        }))
      : [],
  };
};

const tabs = [
  { id: "personal", label: "Personal", icon: UserRound },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "projects", label: "Projects", icon: FileText },
];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10";

function TextField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className={inputClass}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        value={value || ""}
      />
    </label>
  );
}

function TextAreaField({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <textarea
        className={`${inputClass} resize-y leading-6`}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        value={value || ""}
      />
    </label>
  );
}

function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function AddButton({ children, onClick }) {
  return (
    <button
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
      onClick={onClick}
      type="button"
    >
      <Plus aria-hidden="true" className="size-3.5" />
      {children}
    </button>
  );
}

export default function ResumeEditor() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [activeTab, setActiveTab] = useState("personal");
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    let active = true;

    const loadResume = async () => {
      try {
        const { data } = await api.get(`/resumes/${id}`);
        if (active) setResume(normalizeResume(data.resume));
      } catch (error) {
        if (active) setErrorMessage(getApiErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadResume();
    return () => {
      active = false;
    };
  }, [id]);

  const markUnsaved = () => {
    setSaveMessage("Unsaved changes");
    setErrorMessage("");
  };

  const updateResume = (updates) => {
    setResume((current) => ({ ...current, ...updates }));
    markUnsaved();
  };

  const updatePersonalInfo = (field, value) => {
    setResume((current) => ({
      ...current,
      personalInfo: { ...current.personalInfo, [field]: value },
    }));
    markUnsaved();
  };

  const updateExperience = (index, field, value) => {
    setResume((current) => ({
      ...current,
      experience: current.experience.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));
    markUnsaved();
  };

  const updateBullet = (index, bulletIndex, value) => {
    setResume((current) => ({
      ...current,
      experience: current.experience.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              bullets: item.bullets.map((bullet, currentBulletIndex) =>
                currentBulletIndex === bulletIndex ? value : bullet
              ),
            }
          : item
      ),
    }));
    markUnsaved();
  };

  const addExperience = () => {
    updateResume({
      experience: [
        ...resume.experience,
        {
          company: "",
          role: "",
          startDate: "",
          endDate: "",
          bullets: [""],
        },
      ],
    });
  };

  const removeExperience = (index) => {
    updateResume({
      experience: resume.experience.filter((_, itemIndex) => itemIndex !== index),
    });
  };

  const addSkill = (rawValue = skillInput) => {
    const additions = rawValue
      .split(/[,\n]/)
      .map((skill) => skill.trim())
      .filter(Boolean);
    if (additions.length === 0) return;

    updateResume({
      skills: [...new Set([...resume.skills, ...additions])],
    });
    setSkillInput("");
  };

  const addEducation = () => {
    updateResume({
      education: [
        ...resume.education,
        { institution: "", degree: "", year: "", score: "" },
      ],
    });
  };

  const updateEducation = (index, field, value) => {
    updateResume({
      education: resume.education.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    });
  };

  const addProject = () => {
    updateResume({
      projects: [
        ...resume.projects,
        { name: "", techStack: [], description: "", link: "" },
      ],
    });
  };

  const updateProject = (index, field, value) => {
    updateResume({
      projects: resume.projects.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    });
  };

  const saveResume = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSaveMessage("");

    const { title, personalInfo, experience, education, skills, projects } =
      resume;

    try {
      const { data } = await api.put(`/resumes/${id}`, {
        title,
        personalInfo,
        experience,
        education,
        skills,
        projects,
      });
      setResume(normalizeResume(data.resume));
      setSaveMessage("Saved just now");
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc]">
        <div className="no-print">
          <Navbar />
        </div>
        <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm font-medium text-slate-500">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          Loading your resume...
        </div>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-[#f7f8fc]">
        <div className="no-print">
          <Navbar />
        </div>
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          <h1 className="text-xl font-semibold text-slate-900">
            Resume could not be loaded
          </h1>
          <p className="mt-3 text-sm text-rose-700">
            {errorMessage || "This resume may have been deleted."}
          </p>
          <Link
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
            to="/dashboard"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to dashboard
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="resume-editor-shell min-h-screen bg-slate-100">
      <div className="no-print">
        <Navbar />
      </div>

      <main className="resume-editor-layout mx-auto grid max-w-[1600px] gap-0 xl:min-h-[calc(100vh-73px)] xl:grid-cols-[minmax(400px,0.9fr)_minmax(0,1.1fr)]">
        <section className="editor-panel no-print min-w-0 border-r border-slate-200 bg-white xl:max-h-[calc(100vh-73px)] xl:overflow-y-auto">
          <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
            <Link
              className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-indigo-700"
              to="/dashboard"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" />
              All resumes
            </Link>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <label
                  className="sr-only"
                  htmlFor="resume-title"
                >
                  Resume title
                </label>
                <input
                  className="w-full truncate border-0 bg-transparent p-0 text-lg font-semibold text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
                  id="resume-title"
                  onChange={(event) =>
                    updateResume({ title: event.target.value })
                  }
                  placeholder="Untitled Resume"
                  value={resume.title}
                />
                <p aria-live="polite" className="mt-1 text-xs text-slate-500">
                  {saveMessage || "Changes update the preview as you type"}
                </p>
              </div>
              <button
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 sm:px-4"
                disabled={saving}
                onClick={saveResume}
                type="button"
              >
                {saving ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="size-4 animate-spin"
                  />
                ) : (
                  <Save aria-hidden="true" className="size-4" />
                )}
                <span className="hidden sm:inline">
                  {saving ? "Saving..." : "Save Resume"}
                </span>
                <span className="sm:hidden">{saving ? "Saving" : "Save"}</span>
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              aria-live="assertive"
              className="mx-5 mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-7"
              role="alert"
            >
              {errorMessage}
            </div>
          )}

          <nav
            aria-label="Resume sections"
            className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 py-3 sm:px-6"
          >
            {tabs.map(({ id: tabId, label, icon: Icon }) => (
              <button
                aria-current={activeTab === tabId ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeTab === tabId
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
                key={tabId}
                onClick={() => setActiveTab(tabId)}
                type="button"
              >
                <Icon aria-hidden="true" className="size-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <form
            className="space-y-6 p-5 sm:p-7"
            onSubmit={(event) => event.preventDefault()}
          >
            {activeTab === "personal" && (
              <div className="space-y-5">
                <SectionTitle
                  description="The essentials at the top of your resume."
                  title="Personal information"
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Full name"
                    onChange={(value) => updatePersonalInfo("fullName", value)}
                    placeholder="Jordan Lee"
                    value={resume.personalInfo.fullName}
                  />
                  <TextField
                    label="Email"
                    onChange={(value) => updatePersonalInfo("email", value)}
                    placeholder="jordan@example.com"
                    type="email"
                    value={resume.personalInfo.email}
                  />
                  <TextField
                    label="Phone"
                    onChange={(value) => updatePersonalInfo("phone", value)}
                    placeholder="+1 555 0100"
                    type="tel"
                    value={resume.personalInfo.phone}
                  />
                  <TextField
                    label="Location"
                    onChange={(value) => updatePersonalInfo("location", value)}
                    placeholder="City, Country"
                    value={resume.personalInfo.location}
                  />
                  <TextField
                    label="LinkedIn"
                    onChange={(value) => updatePersonalInfo("linkedin", value)}
                    placeholder="linkedin.com/in/you"
                    value={resume.personalInfo.linkedin}
                  />
                  <TextField
                    label="GitHub"
                    onChange={(value) => updatePersonalInfo("github", value)}
                    placeholder="github.com/you"
                    value={resume.personalInfo.github}
                  />
                </div>
                <TextAreaField
                  label="Professional summary"
                  onChange={(value) => updatePersonalInfo("summary", value)}
                  placeholder="A concise introduction highlighting your experience, strengths, and the value you bring."
                  rows={5}
                  value={resume.personalInfo.summary}
                />
              </div>
            )}

            {activeTab === "skills" && (
              <div>
                <SectionTitle
                  description="Add relevant tools and strengths. Press Enter or use commas to add multiple skills."
                  title="Skills"
                />
                <div className="flex gap-2">
                  <input
                    className={`${inputClass} mt-0`}
                    onChange={(event) => setSkillInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === ",") {
                        event.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="e.g. React, project management"
                    value={skillInput}
                  />
                  <button
                    aria-label="Add skill"
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700"
                    onClick={() => addSkill()}
                    type="button"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                  </button>
                </div>
                <div className="mt-5 flex min-h-28 flex-wrap content-start gap-2 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
                  {resume.skills.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      Your skills will appear here.
                    </p>
                  ) : (
                    resume.skills.map((skill, index) => (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-800"
                        key={`${skill}-${index}`}
                      >
                        {skill}
                        <button
                          aria-label={`Remove ${skill}`}
                          className="rounded-full text-indigo-400 transition hover:text-rose-600"
                          onClick={() =>
                            updateResume({
                              skills: resume.skills.filter(
                                (_, skillIndex) => skillIndex !== index
                              ),
                            })
                          }
                          type="button"
                        >
                          <X aria-hidden="true" className="size-3.5" />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "experience" && (
              <div>
                <SectionTitle
                  action={
                    <AddButton onClick={addExperience}>Add role</AddButton>
                  }
                  description="Focus on outcomes and measurable impact."
                  title="Work experience"
                />
                {resume.experience.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center">
                    <BriefcaseBusiness
                      aria-hidden="true"
                      className="mx-auto size-6 text-slate-300"
                    />
                    <p className="mt-3 text-sm text-slate-500">
                      Add your first experience entry.
                    </p>
                    <AddButton onClick={addExperience}>Add role</AddButton>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {resume.experience.map((item, index) => (
                      <article
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                        key={`experience-${index}`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-800">
                            Role {index + 1}
                          </h3>
                          <button
                            aria-label={`Remove role ${index + 1}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => removeExperience(index)}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <TextField
                            label="Job title"
                            onChange={(value) =>
                              updateExperience(index, "role", value)
                            }
                            placeholder="Product Designer"
                            value={item.role}
                          />
                          <TextField
                            label="Company"
                            onChange={(value) =>
                              updateExperience(index, "company", value)
                            }
                            placeholder="Company name"
                            value={item.company}
                          />
                          <TextField
                            label="Start date"
                            onChange={(value) =>
                              updateExperience(index, "startDate", value)
                            }
                            placeholder="Jan 2022"
                            value={item.startDate}
                          />
                          <TextField
                            label="End date"
                            onChange={(value) =>
                              updateExperience(index, "endDate", value)
                            }
                            placeholder="Present"
                            value={item.endDate}
                          />
                        </div>
                        <div className="mt-5">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">
                              Achievement bullets
                            </span>
                            <button
                              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                              onClick={() =>
                                updateExperience(index, "bullets", [
                                  ...item.bullets,
                                  "",
                                ])
                              }
                              type="button"
                            >
                              + Add bullet
                            </button>
                          </div>
                          <div className="space-y-2">
                            {item.bullets.map((bullet, bulletIndex) => (
                              <div
                                className="flex items-start gap-2"
                                key={`bullet-${index}-${bulletIndex}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-3.5 size-1.5 shrink-0 rounded-full bg-indigo-400"
                                />
                                <textarea
                                  aria-label={`Role ${index + 1}, achievement ${bulletIndex + 1}`}
                                  className={`${inputClass} mt-0 min-h-20 resize-y`}
                                  onChange={(event) =>
                                    updateBullet(
                                      index,
                                      bulletIndex,
                                      event.target.value
                                    )
                                  }
                                  placeholder="Improved a process by 20% by..."
                                  rows={2}
                                  value={bullet}
                                />
                                <button
                                  aria-label={`Remove achievement ${bulletIndex + 1}`}
                                  className="mt-2 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                                  onClick={() =>
                                    updateExperience(index, "bullets",
                                      item.bullets.filter(
                                        (_, currentIndex) =>
                                          currentIndex !== bulletIndex
                                      )
                                    )
                                  }
                                  type="button"
                                >
                                  <X aria-hidden="true" className="size-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </article>
                    ))}
                    <AddButton onClick={addExperience}>Add another role</AddButton>
                  </div>
                )}
              </div>
            )}

            {activeTab === "education" && (
              <div>
                <SectionTitle
                  action={
                    <AddButton onClick={addEducation}>
                      Add education
                    </AddButton>
                  }
                  description="Include degrees, training, and relevant academic work."
                  title="Education"
                />
                {resume.education.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Add your education details when you&apos;re ready.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {resume.education.map((item, index) => (
                      <article
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                        key={`education-${index}`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-800">
                            Education {index + 1}
                          </h3>
                          <button
                            aria-label={`Remove education ${index + 1}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            onClick={() =>
                              updateResume({
                                education: resume.education.filter(
                                  (_, itemIndex) => itemIndex !== index
                                ),
                              })
                            }
                            type="button"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <TextField
                            label="Institution"
                            onChange={(value) =>
                              updateEducation(index, "institution", value)
                            }
                            placeholder="University name"
                            value={item.institution}
                          />
                          <TextField
                            label="Degree"
                            onChange={(value) =>
                              updateEducation(index, "degree", value)
                            }
                            placeholder="BSc Computer Science"
                            value={item.degree}
                          />
                          <TextField
                            label="Year"
                            onChange={(value) =>
                              updateEducation(index, "year", value)
                            }
                            placeholder="2020"
                            value={item.year}
                          />
                          <TextField
                            label="Score (optional)"
                            onChange={(value) =>
                              updateEducation(index, "score", value)
                            }
                            placeholder="3.8 GPA"
                            value={item.score}
                          />
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "projects" && (
              <div>
                <SectionTitle
                  action={
                    <AddButton onClick={addProject}>Add project</AddButton>
                  }
                  description="Show relevant work and the tools you used."
                  title="Projects"
                />
                {resume.projects.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                    Add a project to showcase your work.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {resume.projects.map((project, index) => (
                      <article
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                        key={`project-${index}`}
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-slate-800">
                            Project {index + 1}
                          </h3>
                          <button
                            aria-label={`Remove project ${index + 1}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            onClick={() =>
                              updateResume({
                                projects: resume.projects.filter(
                                  (_, itemIndex) => itemIndex !== index
                                ),
                              })
                            }
                            type="button"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                        <div className="space-y-3">
                          <TextField
                            label="Project name"
                            onChange={(value) =>
                              updateProject(index, "name", value)
                            }
                            placeholder="Project name"
                            value={project.name}
                          />
                          <TextField
                            label="Technologies (comma separated)"
                            onChange={(value) =>
                              updateProject(
                                index,
                                "techStack",
                                value
                                  .split(",")
                                  .map((item) => item.trim())
                                  .filter(Boolean)
                              )
                            }
                            placeholder="React, Node.js, MongoDB"
                            value={project.techStack.join(", ")}
                          />
                          <TextAreaField
                            label="Description"
                            onChange={(value) =>
                              updateProject(index, "description", value)
                            }
                            placeholder="What did you build and what was the result?"
                            value={project.description}
                          />
                          <TextField
                            label="Project link"
                            onChange={(value) =>
                              updateProject(index, "link", value)
                            }
                            placeholder="https://..."
                            type="url"
                            value={project.link}
                          />
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>
        </section>

        <section className="resume-preview-panel min-w-0 bg-slate-100 px-4 py-6 sm:px-8 sm:py-8">
          <div className="preview-toolbar no-print mx-auto mb-5 flex max-w-[816px] items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Live preview
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Single-column, ATS-friendly layout
              </p>
            </div>
            <button
              className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700"
              onClick={() => window.print()}
              type="button"
            >
              <Download aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Download PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>
          <ResumePreview resume={resume} />
        </section>
      </main>
    </div>
  );
}
