import { FlowDiagram } from "@/components/FlowDiagram";
import { Hero } from "@/components/Hero";
import { Levers } from "@/components/Levers";
import { Nav } from "@/components/Nav";
import { Sources } from "@/components/Sources";
import { APP_NAME } from "@/lib/site";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <FlowDiagram />
        <Levers />
        <Sources />
      </main>
      <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted">
        {APP_NAME} is a free tool by Meterline, a fictional company for a take-home assignment.
      </footer>
    </>
  );
}
