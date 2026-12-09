import type { Metadata } from "next";
import ProfilPageClient from "./ProfilPage";

export const metadata: Metadata = { title: "Mon compte" };

export default function ProfilPage() {
  return <ProfilPageClient />;
}
