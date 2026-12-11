
import PageTransition from "@/components/page-transition";
import Footer from "@/components/Footer";
import { Separator } from "@/components/ui/separator";
import fs from "fs";
import path from "path";
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function cleanHeadingText(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[`*_~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function slugify(text: string): string {
    return cleanHeadingText(text)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "");
}

function extractText(children: React.ReactNode): string {
    return React.Children.toArray(children)
        .map((child) => {
            if (
                typeof child === "string" ||
                typeof child === "number"
            ) {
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
    const headingRegex = /^(#{1,3})\s+(.+?)\s*#*\s*$/gm;

    const headings: {
        level: number;
        text: string;
        id: string;
        version?: string;
    }[] = [];

    const seenIds = new Map<string, number>();
    let match;

    while ((match = headingRegex.exec(markdown)) !== null) {
        const level = match[1].length;
        const rawText = match[2].trim();
        const cleanText = cleanHeadingText(rawText);

        const baseId = slugify(cleanText);
        const count = seenIds.get(baseId) ?? 0;

        seenIds.set(baseId, count + 1);

        const versionMatch =
            level <= 2
                ? cleanText.match(
                      /^v?(\d+\.\d+\.\d+)(?!\d)/i,
                  )
                : null;

        headings.push({
            level,
            text: cleanText,
            id: count === 0 ? baseId : `${baseId}-${count}`,
            version: versionMatch
                ? `v${versionMatch[1]}`
                : undefined,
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

    const versions = headings.filter(
        (heading) => heading.version,
    );

    const renderSeenIds = new Map<string, number>();

    const getUniqueRenderId = (text: string) => {
        const baseId = slugify(text);
        const count = renderSeenIds.get(baseId) ?? 0;

        renderSeenIds.set(baseId, count + 1);

        return count === 0
            ? baseId
            : `${baseId}-${count}`;
    };

    return (
        <PageTransition>
            <main className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-zinc-950 dark:text-zinc-100">
                <section className="px-6 py-12 sm:px-10 lg:px-16 lg:py-16">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">

                        {versions.length > 0 && (
                            <aside className="lg:sticky lg:top-24 lg:h-fit">
                                <p className="mb-5 text-xs font-semibold uppercase tracking-[0.15em] text-blue-800 dark:text-blue-400">
                                    Versions
                                </p>

                                <nav aria-label="Changelog versions">
                                    <ul className="space-y-3 border-l border-gray-200 dark:border-zinc-800">
                                        {versions.map((version) => (
                                            <li key={version.id}>
                                                <a
                                                    href={`#${version.id}`}
                                                    className="block border-l-2 border-transparent py-1 pl-4 text-sm font-medium text-gray-500 transition-colors hover:border-blue-800 hover:text-blue-800 dark:text-zinc-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
                                                >
                                                    {version.version}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            </aside>
                        )}

                        <article className="min-w-0">
                            <div className="prose prose-lg max-w-none dark:prose-invert">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        h1: ({ children }) => {
                                            const id = getUniqueRenderId(
                                                extractText(children),
                                            );

                                            return (
                                                <h2
                                                    id={id}
                                                    className="mb-6 mt-12 scroll-mt-24 text-4xl font-semibold tracking-tight text-gray-900 first:mt-0 dark:text-zinc-100"
                                                >
                                                    {children}
                                                </h2>
                                            );
                                        },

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
                                                className?.includes("language-");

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
                        </article>
                    </div>
                </section>

                <Footer />
            </main>
        </PageTransition>
    );
}
