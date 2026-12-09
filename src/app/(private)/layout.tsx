import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { UserProvider } from "@/context/UserContext";
import { getUser } from "@/app/actions/users/user";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/api/auth/logout");

  return (
    <UserProvider initialUser={{ ...user, name: user.name ?? "" }}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:bg-white focus:px-4 focus:py-2 focus:rounded-md focus:shadow-md focus:text-(--color-principal)"
      >
        Aller au contenu principal
      </a>
      <div className="flex min-h-screen flex-col bg-[#F9FAFB]">
        <Header />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
      </div>
    </UserProvider>
  );
}
