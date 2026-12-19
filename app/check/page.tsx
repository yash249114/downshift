import type { Metadata } from "next";
import { CheckApp } from "@/components/CheckApp";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = { title: "Check my LLM bill" };

export default function CheckPage() {
  return (
    <>
      <Nav />
      <main>
        <CheckApp />
      </main>
    </>
  );
}
