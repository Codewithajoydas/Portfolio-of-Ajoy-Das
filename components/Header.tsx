"use client";
import { SidebarContext } from "@/store/components/Sidebar";
import { Pacifico } from "next/font/google";
import pkg from "@/package.json";
import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MoreHorizontal, Menu } from "lucide-react";
import Image from "next/image";
import { clsx } from "cn";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { p_links, s_links } from "@/navigation";
const pacifico = Pacifico({
  variable: "--font-pacifico",
  subsets: ["latin"],
  weight: "400",
});

export const VersionComponent = () => {
  return (
    <sub className="text-muted-foreground font-light text-xs">v{pkg.version ?? ""}</sub>
  );
};

export default function HeaderComponent() {
  const { toggleSidebar } = useContext(SidebarContext);
  const router = useRouter();
  const [scrollDirection, setScrollDirection] = useState("top");
  const [scrollPosition, setScrollPosition] = useState(0);
  useEffect(() => {
    let currentPosition = window.scrollY;
    const handleScroll = () => {
      const newPosition = window.scrollY;
      setScrollPosition(newPosition);
      if (Math.abs(newPosition - currentPosition) < 10) return;
      const direction = newPosition > currentPosition ? "down" : "up";
      setScrollDirection(direction);
      currentPosition = newPosition;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-in-out",
        scrollPosition <= 10
          ? "bg-transparent border-transparent"
          : "border border-gray-200/50 dark:border-zinc-800/50 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md shadow-sm",
      )}
      style={{
        transform:
          scrollDirection === "down" && scrollPosition > 100
            ? "translateY(-100%)"
            : "translateY(0)",
        opacity: scrollDirection === "down" && scrollPosition > 100 ? 0 : 1,
        pointerEvents:
          scrollDirection === "down" && scrollPosition > 100 ? "none" : "auto",
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div
          className={clsx(
            "flex h-16 items-center justify-between px-6 transition-all duration-300 rounded-xl",
          )}
        >
          {/* Logo */}
          <Link
            href="/"
            aria-label="Codewithajoydas home"
            className="group flex items-center gap-2 transition-transform duration-200 active:scale-95"
          >
            <Image
              src="/icons/favicon-32x32.png"
              alt="Codewithajoydas Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain"
            />
            <span
              className={clsx(
                pacifico.className,
                "text-xl font-bold tracking-tight transition-colors duration-200",
                "text-gray-900 dark:text-white",
                "group-hover:text-blue-600 dark:group-hover:text-blue-400",
              )}
            >
              Codewithajoydas{" "}
              <sub className="text-muted-foreground font-light">
                v{pkg.version ?? ""}
              </sub>
            </span>
          </Link>
          {/* Desktop Navigation */}
          <nav className="hidden xl:block" aria-label="Main navigation">
            <ul className="flex items-center gap-1">
              {p_links.map((link) => {
                const active = isActive(link.href);
                const Icon = link.icon;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "group relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200",
                        active
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-white",
                      )}
                    >
                      <Icon
                        size={16}
                        className="opacity-80 transition-transform duration-200 group-hover:scale-110"
                      />
                      <span>{link.name}</span>
                      {/* Active / Hover Indicator Line */}
                      <span
                        className={clsx(
                          "absolute bottom-0 left-1/2 h-0.5 -translate-x-1/2 bg-blue-600 dark:bg-blue-400 transition-all duration-300",
                          active
                            ? "w-5 opacity-100"
                            : "w-0 opacity-0 group-hover:w-3 group-hover:opacity-70",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant={"outline"}
                      className={"rounded-none bg-transparent"}
                    />
                  }
                >
                  {" "}
                  <MoreHorizontal
                    size={16}
                    className="opacity-80 transition-transform duration-200 group-hover:scale-110"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className={
                    "rounded-none w-fit bg-white/50 dark:bg-black/50 backdrop-blur-2xl"
                  }
                >
                  <DropdownMenuGroup className={"min-w-fit w-[150px]"}>
                    {s_links.map((link) => {
                      return (
                        <DropdownMenuItem
                          className={clsx(
                            "p-2 rounded-none",
                            isActive(link.href) &&
                              "border-l-3 border-blue-600 dark:border-blue-400",
                          )}
                          key={link.href}
                          onClick={() => {
                            router.push(link.href);
                          }}
                        >
                          <link.icon
                            size={16}
                            className="opacity-80 transition-transform duration-200 group-hover:scale-110"
                          />
                          {link.name}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </ul>
          </nav>
          {/* Mobile & Small Screen Menu Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Open navigation menu"
            className={clsx(
              "flex h-10 w-10 items-center justify-center border transition-all duration-200 xl:hidden active:scale-95",
              "border-gray-200 text-gray-700 bg-white/50",
              "hover:border-gray-300 hover:bg-gray-50 hover:text-blue-600",
              "dark:border-zinc-800 dark:text-zinc-300 dark:bg-zinc-900/50",
              "dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-blue-400",
            )}
          >
            <Menu size={20} strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}
