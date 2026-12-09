"use client";

import { useState } from "react";
import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@/context/UserContext";
import { getInitials } from "@/components/ui/StatusBadge";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Tableau de bord",
    icon: "/images/icons/menu-items-project.png",
    activeIcon: "/images/icons/menu-items.png",
    isActive: (p: string) => p === "/dashboard",
  },
  {
    href: "/projects",
    label: "Projets",
    icon: "/images/icons/folder.png",
    activeIcon: "/images/icons/folder-white.png",
    isActive: (p: string) => p.startsWith("/projects"),
  },
];

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return NAV_ITEMS.map((item) => {
    const active = item.isActive(pathname);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "flex items-center gap-3 rounded-[7px] px-5 py-3 text-sm font-medium transition-colors md:px-8",
          active
            ? "bg-[#0F0F0F] text-white"
            : "bg-white text-(--color-principal) hover:bg-[#FFE8D9]"
        )}
      >
        <img
          src={active ? item.activeIcon : item.icon}
          alt=""
          width={20}
          height={20}
          className="h-5 w-5"
        />
        {item.label}
      </Link>
    );
  });
}

export default function Header() {
  const { user, setUser } = useUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    setUser(null);
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="w-full bg-white shadow-sm">
      <div className="mx-auto flex h-20 w-full items-center justify-between gap-4 px-4 md:px-6 lg:px-10 xl:px-16">
        <Link href="/dashboard" className="shrink-0 rounded">
          <img
            src="/images/icons/logo.png"
            alt="Abricot – retour au tableau de bord"
            width={147}
            height={19}
            className="h-auto w-[147px]"
          />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Menu principal">
          <NavLinks pathname={pathname} />
        </nav>

        <div className="flex items-center gap-3">
          {user && (
            <Link
              href="/profil"
              aria-current={pathname === "/profil" ? "page" : undefined}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FFE8D9] text-base font-semibold text-(--color-principal) hover:opacity-80"
            >
              <span aria-hidden="true">{getInitials(user.name)}</span>
              <span className="sr-only">Mon compte ({user.name})</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 md:block"
          >
            {loggingOut ? "Déconnexion…" : "Se déconnecter"}
          </button>

          <button
            type="button"
            className="rounded-md px-3 py-2 md:hidden"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((o) => !o)}
          >
            <span className="sr-only">
              {isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            </span>
            <span aria-hidden="true" className="mb-1 block h-0.5 w-6 bg-black" />
            <span aria-hidden="true" className="mb-1 block h-0.5 w-6 bg-black" />
            <span aria-hidden="true" className="block h-0.5 w-6 bg-black" />
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        hidden={!isMenuOpen}
        className="flex flex-col gap-2 bg-white px-4 pb-4 md:hidden"
        aria-label="Menu mobile"
      >
        <NavLinks pathname={pathname} onNavigate={() => setIsMenuOpen(false)} />
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="rounded-[7px] px-5 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-100"
        >
          Se déconnecter
        </button>
      </nav>
    </header>
  );
}
