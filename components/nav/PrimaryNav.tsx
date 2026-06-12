"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut, useSession } from "next-auth/react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useEffect, useState } from "react";

function NavLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/" && pathname?.startsWith(href));

  return (
    <Link
      href={href}
      className={[
        "text-sm px-3.5 py-1.5 rounded-lg transition-colors",
        active
          ? "text-gray-900 font-medium bg-gray-100"
          : "text-gray-500 hover:bg-gray-100 hover:text-gray-900",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export function PrimaryNav() {
  const { data: session } = useSession();
  const [githubAvailable, setGithubAvailable] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/providers")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (cancelled) return;
        setGithubAvailable(Boolean(json?.github));
      })
      .catch(() => {
        if (cancelled) return;
        setGithubAvailable(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 h-[60px] bg-white border-b-[0.5px] border-black/[0.08]">
      <div className="relative h-full container flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="h-[30px] w-[30px] rounded-lg bg-gray-900 inline-flex items-center justify-center">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M6 16L12 8L18 16"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-[15px] font-medium text-gray-900">
            DevBounty
          </span>
        </Link>

        <nav className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center gap-1.5">
          <NavLink href="/marketplace" label="Marketplace" />
          <NavLink href="/post" label="Post a bounty" />
          <NavLink href="/leaderboard" label="Leaderboard" />
          <NavLink href="/companies" label="Companies" />
          <NavLink href="/docs" label="Docs" />
        </nav>

        <div className="flex items-center gap-2.5">
          {!session ? (
            <>
              <button
                type="button"
                className="text-sm border-[0.5px] border-black/20 px-4 py-1.5 rounded-lg text-gray-900 hover:bg-gray-50"
                disabled={!githubAvailable}
                onClick={() => signIn("github", { callbackUrl: "/marketplace" })}
              >
                Sign in
              </button>
              <button
                type="button"
                className={[
                  "text-sm px-4 py-2 rounded-lg flex items-center gap-1.5",
                  githubAvailable
                    ? "bg-gray-900 text-white hover:opacity-90"
                    : "bg-gray-100 text-gray-400",
                ].join(" ")}
                disabled={!githubAvailable}
                onClick={() => signIn("github", { callbackUrl: "/marketplace" })}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 .5C5.73.5.75 5.62.75 12c0 5.1 3.29 9.42 7.86 10.95.58.11.79-.26.79-.58v-2.2c-3.2.72-3.88-1.58-3.88-1.58-.52-1.37-1.27-1.73-1.27-1.73-1.04-.73.08-.72.08-.72 1.15.08 1.75 1.22 1.75 1.22 1.02 1.79 2.68 1.27 3.33.97.1-.76.4-1.27.72-1.56-2.55-.3-5.23-1.31-5.23-5.83 0-1.29.44-2.35 1.16-3.18-.12-.3-.5-1.52.11-3.17 0 0 .95-.31 3.12 1.21a10.5 10.5 0 0 1 2.84-.4c.96 0 1.93.14 2.84.4 2.17-1.52 3.12-1.21 3.12-1.21.61 1.65.23 2.87.11 3.17.72.83 1.16 1.89 1.16 3.18 0 4.53-2.68 5.52-5.24 5.82.41.37.78 1.1.78 2.22v3.28c0 .32.2.7.8.58A11.3 11.3 0 0 0 23.25 12C23.25 5.62 18.27.5 12 .5z" />
                </svg>
                Connect GitHub
              </button>
            </>
          ) : (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="h-8 w-8 rounded-full border-[0.5px] border-black/[0.08] overflow-hidden"
                  aria-label="Open user menu"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={session.user?.image ?? ""}
                    alt={session.user?.name ?? "User"}
                    className="h-full w-full object-cover"
                  />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="min-w-[220px] rounded-xl border-[0.5px] border-black/[0.08] bg-white p-1 shadow-sm"
                >
                  <div className="px-3 py-2">
                    <div className="text-sm font-medium text-gray-900">
                      {(session.user as unknown as { username?: string | null })
                        ?.username ?? session.user?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      Signed in with GitHub
                    </div>
                  </div>
                  <div className="h-px bg-black/[0.08] my-1" />
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/marketplace"
                      className="block rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 outline-none"
                    >
                      My bounties
                    </Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <Link
                      href="/settings"
                      className="block rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 outline-none"
                    >
                      Settings
                    </Link>
                  </DropdownMenu.Item>
                  <div className="h-px bg-black/[0.08] my-1" />
                  <DropdownMenu.Item
                    onSelect={(e) => {
                      e.preventDefault();
                      signOut({ callbackUrl: "/" });
                    }}
                    className="rounded-lg px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 outline-none cursor-pointer"
                  >
                    Sign out
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
        </div>
      </div>
    </header>
  );
}

