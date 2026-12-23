import ReadingTools from "./ReadingTools";
import ResumeViewer from "./ResumeViewer";
import { useGlitchSound } from "./glitchAudio";
import { createPortal } from "react-dom";
import { useState, useEffect } from "react";

import {
  ArrowUpRight,
  ArrowDown,
  ChessKnight,
  FileText,
  Github,
  Linkedin,
  Menu,
  X,
  Volume2,
  VolumeX,
  Moon,
  Sun,
  ShieldCheck,
  MapPin,
  Apple,
  Box,
  Cloud,
  Crown,
  Monitor,
  Flag,
  Search,
  DoorOpen,
  Award,
  Flame,
  Timer,
  Zap,
  Rocket,
} from "lucide-react";
import { github, linkedin, profiles } from "./profiles";
import projects from "./content/projects.json";

function ProjectArt({ index }: { index: number }) {
  const Icon = [ShieldCheck, Apple, MapPin][index];
  return (
    <div className={"art art" + index} aria-hidden="true">
      <Icon strokeWidth={1.2} />
      <b>0{index + 1} / {projects[index].category}</b>
    </div>
  );
}

const symbols: Record<string, typeof Box> = {
  Machines: Monitor,
  Challenges: Flag,
  Sherlocks: Search,
  Rooms: DoorOpen,
  Badges: Award,
  Streak: Flame,
  Rapid: Timer,
  Blitz: Zap,
  Bullet: Rocket,
};
function Profiles({ chess = false }) {
  const items = Object.entries(profiles).filter(
    ([name, p]) => p.url && (name === "Chess") === chess,
  );
  if (!items.length) return null;
  return (
    <section className="profiles">
      <h2>{chess ? "Outside work" : "Practice"}</h2>
      <div className="pair">
        {items.map(([name, p]) => {
          const label = chess ? "Chess.com" : name;
          const Logo = chess ? Crown : name === "TryHackMe" ? Cloud : Box;
          const rank = p.updated && p.stats.Rank;
          const stats = Object.entries(p.stats).filter(
            ([key, value]) =>
              key !== "Rank" && p.updated && value != null && value !== "",
          );
          return (
            <div key={name}>
              <h3>{label}</h3>
              <a
                className="profileCard"
                href={p.url}
                aria-label={"View " + p.username + " on " + label}
              >
                <div className="identity">
                  <span
                    aria-hidden="true"
                    className={
                      "avatar " +
                      (chess
                        ? "board"
                        : name === "TryHackMe"
                          ? "sky"
                          : "forest")
                    }
                  >
                    {chess ? <ChessKnight /> : "KM"}
                  </span>
                  <div>
                    <strong>{p.username}</strong>
                    <small>
                      {rank
                        ? "Rank " + rank
                        : chess
                          ? "Updated " + p.updated
                          : "View profile ↗"}
                    </small>
                  </div>
                  <Logo aria-hidden="true" />
                </div>
                {stats.length > 0 && (
                  <dl>
                    {stats.map(([key, value]) => {
                      const title = key
                        .replace("Completed rooms", "Rooms")
                        .replace("Completed ", "")
                        .replace("machines", "Machines")
                        .replace("challenges", "Challenges");
                      const Icon = symbols[title] || Award;
                      return (
                        <div key={key}>
                          <dt>
                            <Icon aria-hidden="true" />
                            {title}
                          </dt>
                          <dd>{value}</dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </a>
              {!chess && p.updated && <small>Updated {p.updated}</small>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
// Every generated page loads this shell. Let the browser handle links, scroll
// restoration and fragments, then play the transition on the arriving page.
const source = document.referrer ? new URL(document.referrer) : null;
const [navigation] = performance.getEntriesByType(
  "navigation",
) as PerformanceNavigationTiming[];
const pageTransition =
  navigation?.type === "back_forward" ||
  (navigation?.type !== "reload" &&
    source?.origin === location.origin &&
    source.pathname !== location.pathname);

function motionAllowed() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const featuredPost = "/blog/phishblock/";
const resume = "/resume/";
function Home({ replay }: { replay: number }) {
  return (
    <main id="main">
      <div id="about" className="intro">
        <h1>
          {(!pageTransition || replay > 0) && (
            <span
              aria-hidden="true"
              key={replay}
              className="slice"
              data-name="Katlego Munisola."
            />
          )}
          Katlego Munisola<span>.</span>
        </h1>
        <h2>Assistant computer technician moving into cybersecurity.</h2>
        <p>
          I support IT systems and networks at the Civil Aviation Authority of
          Botswana, and I practise security on Hack The Box and TryHackMe.
        </p>
        <div className="actions">
          <a className="button" href={featuredPost}>
            Read my PhishBlock write-up <ArrowUpRight aria-hidden="true" />
          </a>
          <a className="button resume" href={resume}>
            <FileText aria-hidden="true" /> View résumé
          </a>
          <a href="#projects">
            View projects <ArrowDown />
          </a>
        </div>
      </div>
      <section id="projects">
        <h2>Selected projects</h2>
        <div className="pair">
          {projects.map(({ title, repo, slug, stack, problem, work, result, post }, i) => {
            return (
              <article key={slug}>
                <ProjectArt index={i} />
                <div>
                  <small>{stack}</small>
                  <h3>
                    <a className="card-link" href={"/projects/" + slug + "/"}>
                      {title} <span aria-hidden="true">→</span>
                    </a>
                  </h3>
                  <p>
                    {problem} {work}
                  </p>
                  <p>{result}</p>
                  <div className="actions">
                    {post && <a href={"/blog/" + post + "/?from=projects"}>Read the write-up →</a>}
                    <a
                      className="repo-link"
                      href={github + "/" + repo}
                      aria-label={"View on GitHub — " + title}
                    >
                      <Github aria-hidden="true" /> View on GitHub
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      {/* Restore <Profiles /> here when the practice stats are ready. */}
      <section id="experience">
        <h2>Experience</h2>
        <div className="row">
          <small>Current</small>
          <div>
            <h3>Assistant Computer Technician</h3>Civil Aviation Authority of
            Botswana
            <p>I provide IT and network support.</p>
          </div>
        </div>
        <div className="row">
          <small>Jun – Jul 2023</small>
          <div>
            <h3>DevOps Intern</h3>Botswana Telecommunications Corporation
            <p>
              I worked on a SIM registration site, integrated the BOCRA API and
              supported the team’s build and deployment workflows. I also helped
              improve the PASELA mobile app.
            </p>
          </div>
        </div>
      </section>
      <section id="education">
        <h2>Education & training</h2>
        <div className="row">
          <small>Sep 2026</small>
          <div>
            <h3>BSc Computer Science and Software Engineering</h3>Botswana
            International University of Science and Technology
          </div>
        </div>
        <div className="row">
          <small>Courses</small>
          <div>
            Endpoint Security and Introduction to IoT · Cisco Networking Academy
            <br />
            Aspire Leaders Program · Aspire Institute (2025)
            <br />
            Online Leadership Course · MCW Global (2024)
          </div>
        </div>
        <div className="row">
          <small>Job simulation</small>
          <div>Cyber Security Consulting · PwC US via Forage (2026)</div>
        </div>
      </section>
      <Profiles chess />
    </main>
  );
}
declare global {
  interface Window {
    applyPortfolioTheme: (value: "light" | "dark") => void;
  }
}
function usePageEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const progress = document.getElementById("progress")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    function update() {
      if (!frame) frame = requestAnimationFrame(paintProgress);
    }
    function paintProgress() {
      frame = 0;
      const range = root.scrollHeight - root.clientHeight;
      progress.style.transform =
        "scaleX(" +
        (range > 0 ? Math.min(1, Math.max(0, scrollY / range)) : 0) +
        ")";
    }
    function reveal() {
      observer?.disconnect();
      if (motion.matches || !("IntersectionObserver" in window)) return;
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (!entry.target.matches(":focus-within,:target"))
            entry.target.classList.add("revealed");
          observer?.unobserve(entry.target);
        }
      });
      document
        .querySelectorAll("main section, .entry, #writing article, footer")
        .forEach((el) => {
          if (el.getBoundingClientRect().top >= innerHeight)
            observer?.observe(el);
        });
    }
    reveal();
    update();
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update);
    motion.addEventListener("change", reveal);
    return () => {
      observer?.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.visualViewport?.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      motion.removeEventListener("change", reveal);
    };
  }, []);
}
export default function App() {
  usePageEffects();
  const sound = useGlitchSound();
  const [open, set] = useState(false);
  const [glitch, setGlitch] = useState(() =>
    pageTransition && motionAllowed() ? 1 : 0,
  );
  const [dark, theme] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  useEffect(() => {
    // A back/forward cache restore reuses the mounted app.
    function onShow(event: PageTransitionEvent) {
      if (event.persisted && motionAllowed()) setGlitch((n) => n + 1);
    }
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);
  useEffect(() => {
    if (!glitch) return;
    const reset = window.setTimeout(() => setGlitch(0), 550);
    return () => clearTimeout(reset);
  }, [glitch]);
  const blog = location.pathname.startsWith("/blog");
  const viewer = document.getElementById("resume-viewer");
  const art = document.getElementById("project-art");
  const projectIndex = projects.findIndex((p) => p.slug === art?.dataset.project);
  const returns = document.getElementById("article-origin");
  const fromHome = source?.origin === location.origin && source.pathname === "/";
  const fromList = new URLSearchParams(location.search).get("from") === "projects";
  return (
    <>
      {glitch > 0 && (
        <div
          key={glitch}
          aria-hidden="true"
          className="theme-glitch"
          onAnimationEnd={() => setGlitch(0)}
        />
      )}
      <div id="progress" aria-hidden="true" />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            set(false);
            document.getElementById("menu")?.focus();
          }
        }}
      >
        <a className="logo" href="/">
          KM<span>.</span>
        </a>
        <button
          id="menu"
          aria-controls="navigation"
          aria-label="Navigation"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="navigation"
          className={open ? "open" : ""}
          onClick={() => set(false)}
        >
          <a href="/#projects" aria-current={art ? "location" : undefined}>
            Projects
          </a>
          <a href="/#experience">Experience</a>
          <a href="/blog/" aria-current={blog ? "page" : undefined}>
            Blog
          </a>
          <a href="#contact">Contact</a>
        </nav>
        {typeof AudioContext !== "undefined" && (
          <button
            type="button"
            aria-label="Glitch sounds"
            aria-pressed={sound.enabled}
            title={
              sound.enabled ? "Mute glitch sounds" : "Enable glitch sounds"
            }
            onClick={sound.toggle}
          >
            {sound.enabled ? <Volume2 /> : <VolumeX />}
          </button>
        )}
        <button
          aria-label="Dark mode"
          aria-pressed={dark}
          onClick={() => {
            const value = dark ? "light" : "dark";
            window.applyPortfolioTheme(value);
            if (motionAllowed()) setGlitch((n) => n + 1);
            theme(!dark);
            try {
              localStorage.setItem("katlego-portfolio-theme", value);
            } catch {
              /* Storage may be disabled. */
            }
          }}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
      </header>
      {(art || returns) && <ReadingTools />}
      {!blog && !art && !viewer && <Home replay={sound.replay} />}
      {viewer && createPortal(<ResumeViewer />, viewer)}
      {art && projectIndex >= 0 &&
        createPortal(<ProjectArt index={projectIndex} />, art)}
      {returns && fromHome &&
        createPortal(
          <a href={fromList ? "/#projects" : "/"}>
            {fromList ? "← Selected projects" : "← Home"}
          </a>,
          returns,
        )}

      {createPortal(
        <footer id="contact">
          <h2>Get in touch</h2>
          <div className="actions">
            <a href="mailto:munisolawork@gmail.com">munisolawork@gmail.com</a>
            <a href={linkedin}><Linkedin aria-hidden="true" /> LinkedIn ↗</a>
            <a href={github}><Github aria-hidden="true" /> GitHub ↗</a>
            {!viewer && <a href={resume}>Résumé ↗</a>}
          </div>
        </footer>,
        document.getElementById("bottom")!,
      )}
    </>
  );
}
