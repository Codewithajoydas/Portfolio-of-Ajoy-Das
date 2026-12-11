import PageTransition from "@/components/page-transition";
import { Separator } from "@/components/ui/separator";
import fs from "fs";
import path from "path";
import React from "react";
import Markdown from "react-markdown";

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

function extractText(children: React.ReactNode): string {
    return React.Children.toArray(children)
        .map((child) => {
            if (typeof child === "string" || typeof child === "number")
                return String(child);
            if (React.isValidElement(child) && child.props) {
                return extractText(
                    (child.props as { children?: React.ReactNode }).children,
                );
            }
            return "";
        })
        .join("");
}

function getHeadings(markdown: string) {
    const headingRegex = /^(#{2,3})\s+(.+)$/gm;
    const headings: { level: number; text: string; id: string }[] = [];
    let match;

    while ((match = headingRegex.exec(markdown)) !== null) {
        const rawText = match[2].trim();
        const cleanText = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
        headings.push({
            level: match[1].length,
            text: cleanText,
            id: slugify(rawText),
        });
    }

    return headings;
}

export default function ChangelogPage() {
    const filePath = path.join(process.cwd(), "CHANGELOG.md");
    const changeLog = fs.existsSync(filePath)
        ? fs.readFileSync(filePath, "utf8")
        : "No changelog available yet.";

    const headings = getHeadings(changeLog);

    return (
        <PageTransition>
        <div className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100 mx-auto max-w-6xl px-6 py-16 scroll-smooth">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-12 items-start">
                {/* Table of Contents Sidebar */}
                {headings.length > 0 && (
                    <aside className="lg:sticky lg:top-24  p-4  max-h-[calc(100vh-8rem)] overflow-y-auto border-r border-accent">
                        <p className="text-xs font-semibold  tracking-wider  mb-3">
                            On this page
                        </p>
                        <nav aria-label="Table of contents">
                            <ul className="space-y-2 text-sm">
                                {headings.map((heading, index) => (
                                    <li
                                        key={`${heading.id}-${index}`}
                                        className={
                                            heading.level === 3 ? "pl-3" : ""
                                        }
                                    >
                                        <a
                                            href={`#${heading.id}`}
                                            className="block truncate text-muted-foreground hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
                                            title={heading.text}
                                        >
                                            {heading.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </aside>
                )}

                {/* Main Changelog Content */}
                <main className="min-w-0">
                    <Markdown
                        components={{
                            h1: ({ children }) => (
                                <h1 className="text-3xl font-bold tracking-tight mt-2 mb-4">
                                    {children}
                                </h1>
                            ),
                            h2: ({ children }) => {
                                const id = slugify(extractText(children));
                                return (
                                    <h2
                                        id={id}
                                        className="scroll-mt-24 text-2xl font-semibold border-b border-gray-200 dark:border-zinc-800 pb-2 mt-8 mb-3"
                                    >
                                        {children}
                                    </h2>
                                );
                            },
                            h3: ({ children }) => {
                                const id = slugify(extractText(children));
                                return (
                                    <h3
                                        id={id}
                                        className="scroll-mt-24 text-xl font-semibold mt-6 mb-2"
                                    >
                                        {children}
                                    </h3>
                                );
                            },
                            ul: ({ children }) => (
                                <ul className="list-disc pl-6 space-y-1 text-gray-700 dark:text-zinc-300">
                                    {children}
                                </ul>
                            ),
                            a: ({ href, children }) => (
                                <a
                                    href={href}
                                    className="text-blue-500 hover:underline"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {children}
                                </a>
                            ),
                            code: ({ children }) => (
                                <code className="bg-gray-100 text-gray-800 dark:bg-zinc-800 dark:text-zinc-200 px-1.5 py-0.5 rounded text-sm">
                                    {children}
                                </code>
                            ),
                            hr: () => <Separator className="my-8" />,
                        }}
                    >
                        {changeLog}
                    </Markdown>
                </main>
            </div>
        </div>
        </PageTransition>
    );
}
