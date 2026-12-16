import type { Metadata } from "next";
import { PublicSiteFooter } from "@/components/public-site-footer";
import { PublicSiteHeader } from "@/components/public-site-header";
import { PublicProductDemo } from "@/components/public-product-demo";

export const metadata: Metadata = {
  title: "Product tour",
  description: "Explore how BOOGLE helps you organise applications, understand job fit, build skills and prepare for your next career move.",
  alternates: { canonical: "/demo" },
};

export default function DemoPage() {
  return (
    <div className="app-shell min-h-screen overflow-hidden">
      <PublicSiteHeader />
      <PublicProductDemo />
      <PublicSiteFooter />
    </div>
  );
}
