const STOP_WORDS = new Set(
  "a an the and or but if while with of at by for from to in on into over after before is are was were be been being have has had do does did will would should can could may might must this that these those it its as we you they them their our your which who what when where how all any each more most other some such no not only very".split(
    " "
  )
);

const TECHNICAL_SKILLS = [
  "JavaScript",
  "TypeScript",
  "Node.js",
  "React",
  "Next.js",
  "Vue.js",
  "Angular",
  "Express",
  "Python",
  "Java",
  "C++",
  "C#",
  ".NET",
  "PHP",
  "Ruby",
  "Go",
  "Rust",
  "SQL",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "Redis",
  "Firebase",
  "AWS",
  "Azure",
  "GCP",
  "Docker",
  "Kubernetes",
  "Git",
  "GraphQL",
  "REST API",
  "HTML",
  "CSS",
  "Sass",
  "Tailwind",
  "React Native",
  "Swift",
  "Kotlin",
  "Machine Learning",
  "Data Analysis",
  "TensorFlow",
  "PyTorch",
  "CI/CD",
  "Agile",
];

const ACTION_VERBS = new Set(
  "achieved built created delivered designed developed improved increased launched led optimized reduced resolved scaled automated managed implemented".split(
    " "
  )
);

const normalizeText = (value) =>
  value
    .toLowerCase()
    .replace(/\bnode(?:\s*\.?\s*|\s*)js\b/g, " nodejs ")
    .replace(/\breact(?:\s*\.?\s*|\s*)js\b/g, " react ")
    .replace(/\bnext\s*\.?\s*js\b/g, " nextjs ")
    .replace(/\bvue\s*\.?\s*js\b/g, " vue ")
    .replace(/\bexpress\s*\.?\s*js\b/g, " express ")
    .replace(/\bc\+\+/g, " cplusplus ")
    .replace(/\bc#/g, " csharp ")
    .replace(/\.net\b/g, " dotnet ")
    .replace(/\bci\s*\/\s*cd\b/g, " cicd ")
    .replace(/\basp\s*\.?\s*net\b/g, " aspnet ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const tokenize = (value) => normalizeText(value).split(/\s+/).filter(Boolean);

const skillTokens = TECHNICAL_SKILLS.map((label) => ({
  label,
  tokens: tokenize(label),
}));

const containsSequence = (sourceTokens, candidateTokens) =>
  candidateTokens.length > 0 &&
  sourceTokens.some(
    (_, index) =>
      sourceTokens
        .slice(index, index + candidateTokens.length)
        .join(" ") === candidateTokens.join(" ")
  );

const extractKeywords = (jobDescription) => {
  const tokens = tokenize(jobDescription);
  const eligibleTokens = tokens.filter(
    (token) => !STOP_WORDS.has(token) && token.length > 1
  );
  const frequencies = new Map();

  for (const token of eligibleTokens) {
    frequencies.set(token, (frequencies.get(token) || 0) + 1);
  }

  const technical = skillTokens.filter((skill) =>
    containsSequence(tokens, skill.tokens)
  );
  const technicalTokenSet = new Set(technical.flatMap((skill) => skill.tokens));
  const frequent = [...frequencies.entries()]
    .filter(([token, count]) => count > 1 && !technicalTokenSet.has(token))
    .sort(([tokenA, countA], [tokenB, countB]) =>
      countB - countA || tokenA.localeCompare(tokenB)
    )
    .slice(0, 10)
    .map(([token]) => ({ label: token, tokens: [token] }));

  return [...technical, ...frequent];
};

const getResumeText = (resume) => {
  const personalInfo = resume.personalInfo || {};
  const experience = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.projects) ? resume.projects : [];

  return [
    personalInfo.summary,
    ...experience.flatMap((item) => [
      item.company,
      item.role,
      ...(Array.isArray(item.bullets) ? item.bullets : []),
    ]),
    ...(Array.isArray(resume.skills) ? resume.skills : []),
    ...projects.flatMap((project) => [
      project.name,
      project.description,
      ...(Array.isArray(project.techStack) ? project.techStack : []),
    ]),
  ]
    .filter((value) => typeof value === "string")
    .join(" ");
};

const getExperienceBullets = (resume) =>
  (Array.isArray(resume.experience) ? resume.experience : []).flatMap((item) =>
    Array.isArray(item.bullets)
      ? item.bullets.filter((bullet) => typeof bullet === "string")
      : []
  );

const analyzeResume = (resume, jobDescription) => {
  if (!resume || typeof resume !== "object" || Array.isArray(resume)) {
    throw new TypeError("Resume must be an object");
  }
  if (typeof jobDescription !== "string" || !jobDescription.trim()) {
    throw new TypeError("Job description must be a non-empty string");
  }

  const keywords = extractKeywords(jobDescription);
  const resumeTokens = tokenize(getResumeText(resume));
  const matchedKeywords = keywords
    .filter((keyword) => containsSequence(resumeTokens, keyword.tokens))
    .map((keyword) => keyword.label);
  const missingKeywords = keywords
    .filter((keyword) => !containsSequence(resumeTokens, keyword.tokens))
    .map((keyword) => keyword.label);
  const keywordScore = keywords.length
    ? (matchedKeywords.length / keywords.length) * 60
    : 0;

  const personalInfo = resume.personalInfo || {};
  const experience = Array.isArray(resume.experience) ? resume.experience : [];
  const projects = Array.isArray(resume.projects) ? resume.projects : [];
  const skills = Array.isArray(resume.skills) ? resume.skills : [];
  const completenessScore =
    (typeof personalInfo.summary === "string" && personalInfo.summary.trim()
      ? 5
      : 0) +
    (experience.length > 0 ? 5 : 0) +
    (projects.length > 0 ? 5 : 0) +
    (skills.length > 0 ? 5 : 0);

  const bullets = getExperienceBullets(resume);
  const hasActionVerb = bullets.some((bullet) =>
    tokenize(bullet).some((token) => ACTION_VERBS.has(token))
  );
  const hasQuantifiableResult = bullets.some((bullet) => /\d/.test(bullet));
  const impactScore = (hasActionVerb ? 10 : 0) + (hasQuantifiableResult ? 10 : 0);

  const suggestions = [];
  if (
    typeof personalInfo.summary !== "string" ||
    !personalInfo.summary.trim()
  ) {
    suggestions.push("Add a concise professional summary tailored to the role.");
  }
  if (experience.length === 0) {
    suggestions.push("Add relevant work experience with clear impact.");
  }
  if (projects.length === 0) {
    suggestions.push("Include relevant projects that demonstrate your skills.");
  }
  if (skills.length === 0) {
    suggestions.push("Add a dedicated skills section using relevant job-description terms.");
  }
  if (missingKeywords.length > 0) {
    suggestions.push(
      `Consider incorporating relevant missing keywords: ${missingKeywords.join(", ")}.`
    );
  }
  if (!hasActionVerb || !hasQuantifiableResult) {
    suggestions.push(
      "Strengthen experience bullets with action verbs and measurable results."
    );
  }

  return {
    matchScore: Math.round(keywordScore + completenessScore + impactScore),
    matchedKeywords,
    missingKeywords,
    suggestions,
  };
};

export default analyzeResume;
