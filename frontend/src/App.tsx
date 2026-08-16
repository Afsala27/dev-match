import { useEffect, useState } from "react";
import {
  getDevelopers,
  getDeveloperById,
  getDeveloperRecommendations,
  getJobs,
  type Developer,
  type Recommendation,
  type Job,
} from "./api";
import "./App.css";

type View = "home" | "matches";

function App() {
  const [view, setView] = useState<View>("home");

  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [recommendations, setRecommendations] = useState<
    Recommendation[]
  >([]);

  const [selectedDeveloper, setSelectedDeveloper] =
    useState<Developer | null>(null);

  const [loadingDevelopers, setLoadingDevelopers] =
    useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] =
    useState(false);

  const [developerError, setDeveloperError] =
    useState("");
  const [jobsError, setJobsError] = useState("");
  const [recommendationError, setRecommendationError] =
    useState("");

  // Load developers
  useEffect(() => {
    async function loadDevelopers() {
      try {
        const data = await getDevelopers();
        setDevelopers(data);
      } catch (error) {
        console.error(error);
        setDeveloperError(
          "Unable to load developers."
        );
      } finally {
        setLoadingDevelopers(false);
      }
    }

    loadDevelopers();
  }, []);

  // Load jobs
  useEffect(() => {
    async function loadJobs() {
      try {
        const data = await getJobs();
        setJobs(data);
      } catch (error) {
        console.error(error);
        setJobsError("Unable to load jobs.");
      } finally {
        setLoadingJobs(false);
      }
    }

    loadJobs();
  }, []);

  // Open developer match page
  async function handleFindJobs(
    developer: Developer
  ) {
    setSelectedDeveloper(developer);
    setRecommendations([]);
    setRecommendationError("");
    setLoadingRecommendations(true);

    // Change the screen immediately
    setView("matches");

    try {
      const [profile, recommendations] =
        await Promise.all([
          getDeveloperById(developer.id),
          getDeveloperRecommendations(
            developer.id
          ),
        ]);

      setSelectedDeveloper(profile);
      setRecommendations(recommendations);
    } catch (error) {
      console.error(error);

      setRecommendationError(
        "Unable to load job recommendations."
      );
    } finally {
      setLoadingRecommendations(false);
    }
  }

  function handleBackToJobs() {
    setView("home");
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="container header-content">
          <h1>DevMatch</h1>

          <span className="subtitle">
            Graph-powered developer matching
          </span>
        </div>
      </header>

      <main className="container">
        {view === "home" && (
          <>
            {/* Hero */}
            <section className="hero">
              <h2>
                Find the right developer
                opportunities
              </h2>

              <p>
                Discover jobs based on skills,
                experience, and meaningful project
                relationships.
              </p>
            </section>

            {/* Developer Selection */}
            <section className="card">
              <h3>Select a developer</h3>

              {loadingDevelopers && (
                <p className="muted">
                  Loading developers...
                </p>
              )}

              {developerError && (
                <p className="error">
                  {developerError}
                </p>
              )}

              {!loadingDevelopers &&
                !developerError && (
                  <div className="developer-list">
                    {developers.map(
                      (developer) => (
                        <div
                          className="developer"
                          key={developer.id}
                        >
                          <div>
                            <strong>
                              {developer.name}
                            </strong>

                            <p>
                              {
                                developer.experienceYears
                              }{" "}
                              years experience
                            </p>

                            <span>
                              {developer.email}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              handleFindJobs(
                                developer
                              )
                            }
                          >
                            Find matching jobs
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}
            </section>

            {/* Available Jobs */}
            <section className="jobs-section">
              <div className="section-heading">
                <div>
                  <h2>Available jobs</h2>

                  <p className="muted">
                    Explore all available
                    opportunities.
                  </p>
                </div>
              </div>

              {loadingJobs && (
                <div className="card">
                  <p className="muted">
                    Loading jobs...
                  </p>
                </div>
              )}

              {jobsError && (
                <div className="card">
                  <p className="error">
                    {jobsError}
                  </p>
                </div>
              )}

              {!loadingJobs &&
                !jobsError &&
                jobs.length === 0 && (
                  <div className="card">
                    <p className="muted">
                      No jobs available.
                    </p>
                  </div>
                )}

              {!loadingJobs &&
                !jobsError &&
                jobs.map((job) => (
                  <div
                    className="job-card"
                    key={job.id}
                  >
                    <div className="job-header">
                      <div>
                        <h3>{job.title}</h3>

                        <p className="job-meta">
                          {job.company} ·{" "}
                          {job.location} ·{" "}
                          {job.employmentType}
                        </p>
                      </div>
                    </div>

                    <p className="job-description">
                      {job.description}
                    </p>

                    <div className="skills-section">
                      <strong>
                        Required skills
                      </strong>

                      <div className="skills">
                        {job.requiredSkills.map(
                          (skill) => (
                            <span
                              className="skill"
                              key={skill}
                            >
                              {skill}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </section>
          </>
        )}

        {/* Developer Match Page */}
        {view === "matches" &&
          selectedDeveloper && (
            <section className="match-page">
              {/* Back button */}
              <button
                className="back-button"
                onClick={handleBackToJobs}
              >
                ← Back to jobs
              </button>

              {/* Developer Profile */}
              <section className="developer-profile">
                <div className="profile-header">
                  <div>
                    <p className="eyebrow">
                      Developer profile
                    </p>

                    <h2>
                      {selectedDeveloper.name}
                    </h2>

                    <p className="profile-meta">
                      {
                        selectedDeveloper.experienceYears
                      }{" "}
                      years experience ·{" "}
                      {selectedDeveloper.email}
                    </p>
                  </div>
                </div>

                {/* Skills */}
                {selectedDeveloper.skills &&
                  selectedDeveloper.skills.length >
                    0 && (
                    <div className="profile-section">
                      <h3>Skills</h3>

                      <div className="skills">
                        {selectedDeveloper.skills.map(
                          (skill) => (
                            <span
                              className="skill"
                              key={skill.id}
                            >
                              {skill.name}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {/* Projects */}
                {selectedDeveloper.projects &&
                  selectedDeveloper.projects.length >
                    0 && (
                    <div className="profile-section">
                      <h3>Projects</h3>

                      <div className="projects">
                        {selectedDeveloper.projects.map(
                          (project) => (
                            <div
                              className="project"
                              key={project.id}
                            >
                              <div>
                                <strong>
                                  {project.name}
                                </strong>

                                <p>
                                  {
                                    project.description
                                  }
                                </p>
                              </div>

                              <span className="project-company">
                                {project.company}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </section>

              {/* Recommendations */}
              <section className="recommendations">
                <div className="section-heading">
                  <div>
                    <h2>
                      Recommended jobs
                    </h2>

                    <p className="muted">
                      Jobs ranked based on skill
                      matches and graph
                      relationships.
                    </p>
                  </div>
                </div>

                {loadingRecommendations && (
                  <div className="card">
                    <p className="muted">
                      Finding matching jobs...
                    </p>
                  </div>
                )}

                {recommendationError && (
                  <div className="card">
                    <p className="error">
                      {recommendationError}
                    </p>
                  </div>
                )}

                {!loadingRecommendations &&
                  !recommendationError &&
                  recommendations.length ===
                    0 && (
                    <div className="card">
                      <p className="muted">
                        No matching jobs found.
                      </p>
                    </div>
                  )}

                {!loadingRecommendations &&
                  !recommendationError &&
                  recommendations.map(
                    (job) => (
                      <div
                        className="job-card"
                        key={job.id}
                      >
                        <div className="job-header">
                          <div>
                            <h3>
                              {job.title}
                            </h3>

                            <p className="job-meta">
                              {job.location} ·{" "}
                              {
                                job.employmentType
                              }
                            </p>
                          </div>

                          <div className="match-score">
                            {job.matchScore}%
                            match
                          </div>
                        </div>

                        <p className="job-description">
                          {job.description}
                        </p>

                        {/* Matching Skills */}
                        <div className="skills-section">
                          <strong>
                            Matching skills
                          </strong>

                          <div className="skills">
                            {job.matchingSkills.map(
                              (skill) => (
                                <span
                                  className="skill"
                                  key={skill}
                                >
                                  {skill}
                                </span>
                              )
                            )}
                          </div>

                          <p className="muted">
                            {
                              job.matchingSkillCount
                            }{" "}
                            of{" "}
                            {
                              job.totalRequiredSkills
                            }{" "}
                            required skills
                            match.
                          </p>
                        </div>

                        {/* Graph Connections */}
                        {job.connections.length >
                          0 && (
                          <div className="connections">
                            <strong>
                              Relevant experience
                            </strong>

                            {job.connections.map(
                              (
                                connection,
                                index
                              ) => (
                                <div
                                  className="connection"
                                  key={`${connection.project}-${connection.company}-${index}`}
                                >
                                  <span>
                                    {
                                      connection.project
                                    }
                                  </span>

                                  <span>
                                    →
                                  </span>

                                  <span>
                                    {
                                      connection.company
                                    }
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )
                  )}
              </section>
            </section>
          )}
      </main>
    </div>
  );
}

export default App;