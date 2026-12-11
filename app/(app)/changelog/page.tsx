import PageTransition from "@/components/page-transition";
import Footer from "@/components/Footer";
import { Separator } from "@/components/ui/separator";
import fs from "fs";
import path from "path";
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Pacifico } from "next/font/google";

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[`*_~]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

function extractText(children: React.ReactNode): string {
    return React.Children.toArray(children)
        .map((child) => {
            if (typeof child === "string" || typeof child === "number") {
                return String(child);
            }

            if (React.isValidElement(child) && child.props) {
                return extractText(
                    (
                        child.props as {
                            children?: React.ReactNode;
                        }
                    ).children,
                );
            }

            return "";
        })
        .join("");
}

function getHeadings(markdown: string) {
    const headingRegex = /^(#{2,3})\s+(.+)$/gm;

    const headings: {
        level: number;
        text: string;
        id: string;
    }[] = [];

    const seenIds = new Map<string, number>();
    let match;

    while ((match = headingRegex.exec(markdown)) !== null) {
        const rawText = match[2].trim();

        const cleanText = rawText
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/[`*_~]/g, "");

        const baseId = slugify(rawText);
        const count = seenIds.get(baseId) ?? 0;

        seenIds.set(baseId, count + 1);

        headings.push({
            level: match[1].length,
            text: cleanText,
            id: count === 0 ? baseId : `${baseId}-${count}`,
        });
    }

    return headings;
}
const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});
export default function ChangelogPage() {
    const filePath = path.join(process.cwd(), "CHANGELOG.md");

    const changeLog = fs.existsSync(filePath)
        ? fs.readFileSync(filePath, "utf8")
        : "No changelog available yet.";

    const headings = getHeadings(changeLog);

    const latestVersion = headings
        .filter((heading) => heading.level === 2)
        .map((heading) => {
            const match = heading.text.match(/\d+\.\d+\.\d+/);
            return match?.[0];
        })
        .filter((version): version is string => Boolean(version))
        .sort((a, b) => {
            const aParts = a.split(".").map(Number);
            const bParts = b.split(".").map(Number);

            for (let i = 0; i < 3; i++) {
                if (aParts[i] !== bParts[i]) {
                    return bParts[i] - aParts[i];
                }
            }

            return 0;
        })[0];

    const renderSeenIds = new Map<string, number>();

    const getUniqueRenderId = (text: string) => {
        const baseId = slugify(text);
        const count = renderSeenIds.get(baseId) ?? 0;

        renderSeenIds.set(baseId, count + 1);

        return count === 0 ? baseId : `${baseId}-${count}`;
    };

    return (
        <PageTransition>
            <main className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
                <article>
                    {/* Hero Section */}
                    <header className="border-b border-gray-200 bg-gradient-to-br from-blue-50 via-white to-white px-6 py-16 transition-colors duration-300 dark:border-zinc-800 dark:from-blue-950 dark:via-zinc-950 dark:to-zinc-950 sm:px-10 lg:px-16 lg:py-24">
                        <div className="mx-auto max-w-4xl">
                            <div className="flex flex-wrap items-center gap-4 text-xs font-medium uppercase tracking-[0.15em] ">
                                <span>Release Notes</span>

                                {latestVersion && (
                                    <>
                                        <span className="text-gray-400 dark:text-zinc-600">
                                            /
                                        </span>

                                        <span>
                                            Latest:{" "}
                                            {latestVersion.split(" ")[0]}
                                        </span>
                                    </>
                                )}
                            </div>

                            <h1
                                className={`mt-6 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl ${pacifico.className} text-blue-800 dark:text-blue-400`}
                            >
                                Changelog
                            </h1>

                            <p className="mt-8 max-w-3xl text-xl leading-8 text-gray-600 dark:text-zinc-400">
                                Every new feature, design refinement, and bug
                                fix shipped to my portfolio, automatically
                                documented through version history.
                            </p>

                            {headings.length > 0 && (
                                <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-zinc-400">
                                    <span>
                                        {
                                            headings.filter(
                                                (heading) =>
                                                    heading.level === 2,
                                            ).length
                                        }{" "}
                                        releases
                                    </span>

                                    <span className="text-gray-300 dark:text-zinc-700">
                                        ·
                                    </span>

                                    <span>{headings.length} sections</span>
                                </div>
                            )}
                        </div>
                    </header>

                    {/* Changelog Content */}
                    <section className="px-6 py-16 sm:px-10 lg:px-16">
                        <div className="mx-auto max-w-4xl">
                            {/* Table of Contents */}
                            {headings.length > 0 && (
                                <aside className="mb-16 border border-gray-200 p-6 dark:border-zinc-800">
                                    <p className="mb-5 text-xs font-semibold uppercase tracking-[0.15em] text-blue-800 dark:text-blue-400">
                                        On this page
                                    </p>

                                    <nav aria-label="Table of contents">
                                        <ul className="space-y-3">
                                            {headings.map((heading) => (
                                                <li
                                                    key={heading.id}
                                                    className={
                                                        heading.level === 3
                                                            ? "pl-5"
                                                            : ""
                                                    }
                                                >
                                                    <a
                                                        href={`#${heading.id}`}
                                                        title={heading.text}
                                                        className={`block text-sm transition-colors hover:text-blue-800 dark:hover:text-blue-400 ${
                                                            heading.level === 2
                                                                ? "font-semibold text-gray-900 dark:text-zinc-100"
                                                                : "text-gray-500 dark:text-zinc-400"
                                                        }`}
                                                    >
                                                        {heading.level ===
                                                            3 && (
                                                            <span className="mr-2 text-gray-400 dark:text-zinc-600">
                                                                —
                                                            </span>
                                                        )}

                                                        {heading.text}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </nav>
                                </aside>
                            )}

                            {/* Markdown */}
                            <div className="prose prose-lg max-w-none dark:prose-invert">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        h1: ({ children }) => (
                                            <h2 className="mb-6 mt-12 text-4xl font-semibold tracking-tight text-gray-900 dark:text-zinc-100">
                                                {children}
                                            </h2>
                                        ),

                                        h2: ({ children }) => {
                                            const id = getUniqueRenderId(
                                                extractText(children),
                                            );

                                            return (
                                                <h2
                                                    id={id}
                                                    className="mb-5 mt-12 scroll-mt-24 border-b border-gray-200 pb-3 text-3xl font-semibold tracking-tight text-gray-900 first:mt-0 dark:border-zinc-800 dark:text-zinc-100"
                                                >
                                                    {children}
                                                </h2>
                                            );
                                        },

                                        h3: ({ children }) => {
                                            const id = getUniqueRenderId(
                                                extractText(children),
                                            );

                                            return (
                                                <h3
                                                    id={id}
                                                    className="mb-4 mt-10 scroll-mt-24 text-2xl font-semibold tracking-tight text-gray-900 dark:text-zinc-100"
                                                >
                                                    {children}
                                                </h3>
                                            );
                                        },

                                        h4: ({ children }) => (
                                            <h4 className="mb-3 mt-8 text-xl font-semibold text-gray-900 dark:text-zinc-100">
                                                {children}
                                            </h4>
                                        ),

                                        p: ({ children }) => (
                                            <p className="mb-6 text-lg leading-8 text-gray-700 dark:text-zinc-300">
                                                {children}
                                            </p>
                                        ),

                                        a: ({ href, children }) => (
                                            <a
                                                href={href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="font-medium text-blue-800 underline underline-offset-4 dark:text-blue-400"
                                            >
                                                {children}
                                            </a>
                                        ),

                                        ul: ({ children }) => (
                                            <ul className="mb-6 ml-6 list-disc space-y-2 text-gray-700 dark:text-zinc-300">
                                                {children}
                                            </ul>
                                        ),

                                        ol: ({ children }) => (
                                            <ol className="mb-6 ml-6 list-decimal space-y-2 text-gray-700 dark:text-zinc-300">
                                                {children}
                                            </ol>
                                        ),

                                        li: ({ children }) => (
                                            <li className="pl-1 leading-8">
                                                {children}
                                            </li>
                                        ),

                                        blockquote: ({ children }) => (
                                            <blockquote className="my-8 border-l-4 border-blue-800 bg-gray-50 px-6 py-5 text-gray-600 dark:border-blue-400 dark:bg-zinc-900/70 dark:text-zinc-300">
                                                {children}
                                            </blockquote>
                                        ),

                                        code: ({ children, className }) => {
                                            const isBlock =
                                                className?.includes(
                                                    "language-",
                                                );

                                            if (!isBlock) {
                                                return (
                                                    <code className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-blue-800 dark:bg-zinc-800 dark:text-blue-400">
                                                        {children}
                                                    </code>
                                                );
                                            }

                                            return (
                                                <code className="font-mono text-sm leading-7 text-gray-100">
                                                    {children}
                                                </code>
                                            );
                                        },

                                        pre: ({ children }) => (
                                            <pre className="my-8 overflow-x-auto border border-gray-800 bg-gray-950 p-6 text-gray-100 shadow-[6px_6px_0px_#193cb8] dark:border-zinc-700 dark:shadow-[6px_6px_0px_#1e40af]">
                                                {children}
                                            </pre>
                                        ),

                                        img: ({ src, alt }) => {
                                            if (
                                                typeof src !== "string" ||
                                                !/^https?:\/\//i.test(src)
                                            ) {
                                                return null;
                                            }

                                            return (
                                                <div className="my-8">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={src}
                                                        alt={alt || ""}
                                                        loading="lazy"
                                                        className="max-w-full border border-gray-200 dark:border-zinc-800"
                                                    />
                                                </div>
                                            );
                                        },

                                        table: ({ children }) => (
                                            <div className="my-8 overflow-x-auto border border-gray-200 dark:border-zinc-800">
                                                <table className="w-full border-collapse text-left text-sm">
                                                    {children}
                                                </table>
                                            </div>
                                        ),

                                        th: ({ children }) => (
                                            <th className="border-b border-gray-200 bg-gray-50 px-4 py-3 font-semibold text-gray-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                                                {children}
                                            </th>
                                        ),

                                        td: ({ children }) => (
                                            <td className="border-b border-gray-100 px-4 py-3 text-gray-600 dark:border-zinc-800 dark:text-zinc-300">
                                                {children}
                                            </td>
                                        ),

                                        hr: () => (
                                            <Separator className="my-12" />
                                        ),

                                        strong: ({ children }) => (
                                            <strong className="font-semibold text-gray-900 dark:text-zinc-100">
                                                {children}
                                            </strong>
                                        ),
                                    }}
                                >
                                    {changeLog}
                                </ReactMarkdown>
                            </div>
                        </div>
                    </section>
                </article>

                <Footer />
            </main>
        </PageTransition>
    );
}
