import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderCode,
} from "lucide-react";
import Footer from "@/components/Footer";
import PageTransition from "@/components/page-transition";
import { projects } from "@/project-paths";
import { Pacifico } from "next/font/google";
import { absoluteUrl, createSeoMetadata, safeJsonLd } from "@/lib/seo";

const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});

// Change this only when the actual route for this page is different.
const LAB_PAGE_PATH = "/lab";

const formatProjectName = (project: string) =>
  project
    .replace(/^\d+[-_]/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

const pageDescription =
  "A collection of small JavaScript projects, browser experiments, UI interactions, and programming exercises built while learning and experimenting.";

export const metadata = createSeoMetadata({
  title: "JavaScript Lab",
  description: pageDescription,
  path: LAB_PAGE_PATH,
});

type LabPageProps = {
  searchParams: Promise<{ project?: string | string[] }>;
};

export default async function LabPage({ searchParams }: LabPageProps) {
  const params = await searchParams;
  const requestedProject = Array.isArray(params.project)
    ? params.project[0]
    : params.project;

  const selectedIndex = Math.max(
    0,
    projects.findIndex((project) => project === requestedProject),
  );
  const selectedProject = projects[selectedIndex] ?? "";
  const prevProject = selectedIndex > 0 ? projects[selectedIndex - 1] : null;
  const nextProject =
    selectedIndex < projects.length - 1 ? projects[selectedIndex + 1] : null;

  const projectPath = selectedProject
    ? `/projects/${encodeURIComponent(selectedProject.trim())}/index.htm`
    : "";

  const websiteId = absoluteUrl("/#website");
  const personId = absoluteUrl("/about#person");
  const webpageId = absoluteUrl(`${LAB_PAGE_PATH}#webpage`);
  const breadcrumbId = absoluteUrl(`${LAB_PAGE_PATH}#breadcrumb`);
  const itemListId = absoluteUrl(`${LAB_PAGE_PATH}#experiment-list`);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: "Ajoy Das",
        url: absoluteUrl("/about"),
        jobTitle: "Software Developer",
        email: "ajoydas@codewithajoydas.in",
        sameAs: [
          "https://github.com/Codewithajoydas",
          "https://www.instagram.com/codewithajoydas",
          "https://www.facebook.com/profile.php?id=100090674957174",
          "https://www.youtube.com/@codewithajoydas",
        ],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: absoluteUrl("/"),
        name: "Codewithajoydas",
        publisher: {
          "@id": personId,
        },
        inLanguage: "en-IN",
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "JavaScript Lab",
            item: absoluteUrl(LAB_PAGE_PATH),
          },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": webpageId,
        url: absoluteUrl(LAB_PAGE_PATH),
        name: "JavaScript Lab | Codewithajoydas",
        description: pageDescription,
        isPartOf: {
          "@id": websiteId,
        },
        author: {
          "@id": personId,
        },
        breadcrumb: {
          "@id": breadcrumbId,
        },
        mainEntity: {
          "@id": itemListId,
        },
        inLanguage: "en-IN",
      },
      {
        "@type": "ItemList",
        "@id": itemListId,
        name: "JavaScript Projects and Experiments",
        description:
          "Small JavaScript projects, browser experiments, UI interactions, and programming exercises by Ajoy Das.",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: formatProjectName(project),
            url: absoluteUrl(
              `/projects/${encodeURIComponent(project.trim())}/index.htm`,
            ),
            creator: {
              "@id": personId,
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        id="javascript-lab-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={safeJsonLd(structuredData)}
      />

      <PageTransition>
        <main className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
          {/* Compact Editorial Hero */}
          <section className="border-b border-gray-200 bg-gradient-to-b from-blue-50 via-white to-white px-6 pb-10 pt-24 transition-colors duration-300 dark:border-zinc-800 dark:from-blue-950 dark:via-zinc-950 dark:to-zinc-950 sm:px-10 lg:px-16">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.25em] text-gray-500 dark:text-zinc-400">
                  JavaScript Lab
                </p>

                <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight text-gray-900 dark:text-zinc-100 sm:text-5xl lg:text-6xl">
                  Small projects.{" "}
                  <span
                    className={`${pacifico.className} font-normal text-blue-800 dark:text-blue-400`}
                  >
                    Real experiments.
                  </span>
                </h1>

                <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600 dark:text-zinc-400 sm:text-lg">
                  {pageDescription}
                </p>
              </div>

              {/* Quick Lab Stats */}
              <div className="flex shrink-0 items-center gap-6 border-t border-gray-200 pt-4 dark:border-zinc-800 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-zinc-500">
                    Total
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900 dark:text-zinc-100">
                    {String(projects.length).padStart(2, "0")}
                  </p>
                </div>
                <div className="h-9 w-px bg-gray-200 dark:bg-zinc-800" />
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-zinc-500">
                    Stack
                  </p>
                  <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-zinc-100">
                    HTML · CSS · JS
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Preview Stage + Full Visible Project Directory */}
          <section className="px-6 py-8 transition-colors duration-300 sm:px-10 lg:px-16 lg:py-12">
            <div className="mx-auto max-w-7xl space-y-12">
              {/* Full-Width Live Preview Stage */}
              <div
                id="preview"
                className="overflow-hidden border border-gray-200 bg-white transition-colors duration-300 dark:border-zinc-800 dark:bg-zinc-950"
              >
                {/* Unified Toolbar */}
                <div className="flex flex-col gap-4 border-b border-gray-200 bg-gray-50 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/60 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-gray-200 bg-white text-blue-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-blue-400">
                      <FolderCode size={16} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-zinc-500">
                        Experiment {String(selectedIndex + 1).padStart(2, "0")}{" "}
                        / {String(projects.length).padStart(2, "0")}
                      </p>
                      <h2 className="truncate text-lg font-semibold text-gray-900 dark:text-zinc-100">
                        {selectedProject
                          ? formatProjectName(selectedProject)
                          : "No project available"}
                      </h2>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {/* Prev / Next */}
                    <div className="inline-flex border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-950">
                      {prevProject ? (
                        <Link
                          href={`?project=${encodeURIComponent(prevProject)}#preview`}
                          scroll={false}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          title={`Previous: ${formatProjectName(prevProject)}`}
                        >
                          <ChevronLeft size={14} />
                          Prev
                        </Link>
                      ) : (
                        <span className="inline-flex cursor-not-allowed items-center gap-1 px-3 py-2 text-xs font-medium text-gray-300 dark:text-zinc-600">
                          <ChevronLeft size={14} />
                          Prev
                        </span>
                      )}

                      <span className="w-px bg-gray-200 dark:bg-zinc-700" />

                      {nextProject ? (
                        <Link
                          href={`?project=${encodeURIComponent(nextProject)}#preview`}
                          scroll={false}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          title={`Next: ${formatProjectName(nextProject)}`}
                        >
                          Next
                          <ChevronRight size={14} />
                        </Link>
                      ) : (
                        <span className="inline-flex cursor-not-allowed items-center gap-1 px-3 py-2 text-xs font-medium text-gray-300 dark:text-zinc-600">
                          Next
                          <ChevronRight size={14} />
                        </span>
                      )}
                    </div>

                    {projectPath && (
                      <a
                        href={projectPath}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 bg-blue-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600"
                      >
                        Open full tab
                        <ExternalLink
                          size={13}
                          className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </a>
                    )}
                  </div>
                </div>

                {/* Browser Preview Frame */}
                <div className="bg-gray-100 p-3 transition-colors duration-300 dark:bg-zinc-900/70 sm:p-5">
                  <div className="overflow-hidden border border-gray-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
                    <div className="flex h-10 items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 dark:border-zinc-800 dark:bg-zinc-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                      <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
                      <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
                      <div className="ml-3 flex-1 truncate border border-gray-200 bg-white px-3 py-1 text-xs text-gray-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-500">
                        {projectPath || "No project selected"}
                      </div>
                    </div>

                    {projectPath ? (
                      <iframe
                        key={projectPath}
                        src={projectPath}
                        title={`${formatProjectName(selectedProject)} preview`}
                        className="block h-145 w-full border-0 bg-white dark:bg-zinc-950"
                      />
                    ) : (
                      <div className="flex h-145 items-center justify-center text-sm text-gray-500 dark:text-zinc-400">
                        No JavaScript experiments are available yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Full Visible Experiments Directory Grid */}
              <div>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-2 border-b border-gray-200 pb-3 dark:border-zinc-800">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400 dark:text-zinc-500">
                      Directory
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-zinc-100">
                      All {projects.length} Experiments
                    </h2>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-zinc-400">
                    Click any project to load it in the preview above
                  </p>
                </div>

                <nav aria-label="JavaScript experiments">
                  <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {projects.map((project, index) => {
                      const isActive = selectedProject === project;
                      return (
                        <li key={project}>
                          <Link
                            href={`?project=${encodeURIComponent(project)}#preview`}
                            scroll={true}
                            aria-current={isActive ? "page" : undefined}
                            className={`group flex h-full items-center gap-3 border px-3.5 py-3 transition-colors ${
                              isActive
                                ? "border-blue-800 bg-blue-800 text-white dark:border-blue-700 dark:bg-blue-700"
                                : "border-gray-200 bg-white text-gray-700 hover:border-blue-800 hover:bg-blue-50/40 hover:text-gray-900 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:border-blue-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            }`}
                          >
                            <span
                              className={`w-7 shrink-0 text-xs font-medium tabular-nums ${
                                isActive
                                  ? "text-blue-200"
                                  : "text-gray-400 dark:text-zinc-500"
                              }`}
                            >
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <span
                              className="min-w-0 flex-1 truncate text-sm font-medium"
                              title={formatProjectName(project)}
                            >
                              {formatProjectName(project)}
                            </span>

                            <ArrowUpRight
                              size={14}
                              className={`shrink-0 transition-transform duration-200 ${
                                isActive
                                  ? "rotate-45 text-white"
                                  : "text-gray-400 opacity-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-800 group-hover:opacity-100 dark:group-hover:text-blue-400"
                              }`}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            </div>
          </section>

          <Footer />
        </main>
      </PageTransition>
    </>
  );
}