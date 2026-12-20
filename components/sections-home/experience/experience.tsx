"use client";

import AnimatedTextWord from "@/components/animation/AnimatedText";
import ButtonStyling from "@/components/buttons/button-styling";
import H3 from "@/components/text/H3";
import Paragraph from "@/components/text/paragraph";
import TitleSmallDynamic from "@/components/text/title-small-dynamic";
import { useRef, useState } from "react";
import CardExperience from "./card-experience";

interface Card {
  title: string;
  text: string;
  icon:
    | "arrow"
    | "book"
    | "development"
    | "eye"
    | "grid"
    | "mail"
    | "phone"
    | "screen"
    | "work";
  subjectArray: string[];
}

const WorkExperience: Card[] = [
  {
    title: "Backend Developer, Transavia",
    icon: "work",
    text: "June 2025 to present. I build highly scalable backend applications and APIs in C# and .NET on Azure for boarding pass, baggage drop-off and Flying Blue. I maintain the Azure resources with Bicep and CI/CD, with a focus on production stability and GDPR-aware delivery. I build automations for a code factory: GitHub agentic workflow templates on self-hosted runners, sandboxes and network policies, with strict identity and least-privilege permissions. I build MCP services with domain knowledge and scoped access control, plus agent skills for an internal plugin marketplace for AI providers, skills and agents. I verify agent-written code with TLA+, linting rules and automated tests for direct feedback before shipping. I work out the architecture for a safe path to production for vibe-coded applications, including how a code factory can play a major role. I challenge the security team on working safely with AI, help partners try proofs of concept, give AI demos and help organise and improve the AI guild.",
    subjectArray: ["C#", ".NET", "Azure", "Bicep", "CI/CD"],
  },
  {
    title: "Backend Developer, Auto.nl",
    icon: "work",
    text: "September 2024 to May 2025. I built and maintained scalable backend microservices and Azure workloads in .NET (C#) with MongoDB, plus basic backend work in Rust. I owned key backend services in production, focused on reliability, scalability and system stability. I mentored frontend developers across the stack.",
    subjectArray: [".NET", "C#", "MongoDB", "Azure", "Rust (basics)"],
  },
  {
    title: "Frontend Developer, Auto.nl",
    icon: "work",
    text: "February 2024 to September 2024. I took over the Apollo GraphQL backend and the React client after my supervisor left. I delivered backend and frontend features.",
    subjectArray: ["React.js", "Apollo", "GraphQL"],
  },
  {
    title: "Frontend Developer (Internship), Auto.nl",
    icon: "work",
    text: "September 2023 to February 2024. I worked on a React client with Apollo GraphQL. I took part in code reviews and Scrum. I shipped TypeScript features in a hybrid setup.",
    subjectArray: ["React.js", "GraphQL", "TypeScript"],
  },
  {
    title: "Frontend Developer (Internship), Louwman ICT Services",
    icon: "work",
    text: "January 2022 to July 2022. I built web apps with React and Gutenberg, plus reusable components for scalability.",
    subjectArray: ["React.js", "Gutenberg", "WordPress"],
  },
  {
    title: "Full Stack Developer, Day Six",
    icon: "work",
    text: "April 2021 to March 2024. I built custom e-commerce webshops and dashboards with Next.js, WordPress and Node.js, including REST APIs, authentication flows and product filtering. I built Node.js tooling and automation plus reusable components. I worked directly with clients on technical requirements.",
    subjectArray: ["Next.js", "WordPress", "Node.js", "REST APIs"],
  },
  {
    title: "Competitive cycling",
    icon: "work",
    text: "From January 2018 to October 2019 I raced at a high level with the Volkerwessels-Merckx Cycling Team, in the Netherlands and abroad.",
    subjectArray: ["Cycling"],
  },
];

const School: Card[] = [
  {
    title: "Bachelor's, Communication and Multimedia Design",
    icon: "grid",
    text: "September 2020 to June 2024 at the Hogeschool van Amsterdam. Front-end and back-end, specialised in architecture. Two technical internships.",
    subjectArray: ["HvA", "Front-end", "Back-end"],
  },
  {
    title: "Minor, Blockchain Development",
    icon: "grid",
    text: "February 2023 to July 2023. Solidity, NestJS, Node.js and Docker.",
    subjectArray: ["Solidity", "NestJS", "Node.js", "Docker"],
  },
  {
    title: "Minor, Information Design",
    icon: "grid",
    text: "September 2022 to February 2023 at the Hogeschool van Amsterdam. React and D3.js for data visualization.",
    subjectArray: ["React.js", "D3.js"],
  },
  {
    title: "Marketing and communication",
    icon: "grid",
    text: "2016 to 2019 at Johan Cruyff College Amsterdam. Marketing and communication.",
    subjectArray: ["Marketing", "Communication"],
  },
  {
    title: "Vmbo-T",
    icon: "grid",
    text: "I attended VMBO-T at Veenlanden College Vinkeveen, which is a regular school.",
    subjectArray: ["General Education"],
  },
];

const Skills: Card[] = [
  {
    title: "C# & .NET",
    icon: "development",
    text: "C# and .NET are my core stack. At Transavia I build backend applications and APIs on Azure for boarding pass, baggage drop-off and Flying Blue. I maintain those resources with Bicep and CI/CD.",
    subjectArray: ["C#", ".NET", "Azure", "Bicep", "MongoDB"],
  },
  {
    title: "AI engineering",
    icon: "development",
    text: "At Transavia I build code factory automations, MCP services and agent skills for an internal plugin marketplace. I verify agent-written code with TLA+, linting rules and automated tests. I work out a safe path to production for vibe-coded applications. nstack is my open source set of agent skills, including code audits, test design and state-flow checks with TLA+, for Claude Code, Codex, Cursor and GitHub Copilot.",
    subjectArray: [
      "Agentic workflows",
      "MCP",
      "TLA+",
      "nstack",
      "Agent skills",
    ],
  },
  {
    title: "AI tools and model APIs",
    icon: "development",
    text: "I use GitHub Copilot, Claude Code, Grok Bot, Codex and GitHub agentic workflows. For automation I call the Claude API, Gemini API and OpenAI API.",
    subjectArray: [
      "GitHub Copilot",
      "Claude Code",
      "Grok Bot",
      "Codex",
      "Model APIs",
    ],
  },
  {
    title: "Rust (basics)",
    icon: "development",
    text: "I have Rust basics. At Auto.nl I did basic backend work in Rust next to .NET.",
    subjectArray: ["Rust (basics)"],
  },
  {
    title: "TypeScript, Node.js and Python",
    icon: "development",
    text: "I use TypeScript and Node.js for APIs, tooling and automation. I have also used Express, NestJS and Python.",
    subjectArray: ["TypeScript", "Node.js", "Python", "Express", "NestJS"],
  },
  {
    title: "React & Next.js",
    icon: "development",
    text: "I have built interfaces with React and Next.js, including at Auto.nl, Day Six and on this site.",
    subjectArray: ["React.js", "Next.js", "Tailwind CSS"],
  },
  {
    title: "PHP & WordPress",
    icon: "development",
    text: "I have used PHP for WordPress themes and plugins, including client work at Day Six.",
    subjectArray: ["PHP", "WordPress"],
  },
];

const CARDS: Record<string, Card[]> = { Skills, WorkExperience, School };

const Experience = () => {
  const [subject, setSubject] = useState<string>("Skills");
  const data = CARDS[subject] ?? [];
  const myRef = useRef<null | HTMLDivElement>(null);

  return (
    <>
      <div id="experience" ref={myRef} className="mt-[-60px] pt-6"></div>
      <section className="bg-softBlack py-8 md:py-12">
        <div className="container grid grid-cols-1 md:grid-cols-2 md:gap-5">
          <div className="col-span-1">
            <div className="sticky top-8 md:top-[200px]">
              <TitleSmallDynamic
                className="mb-2"
                list={["Skills", "Work Experience", "Education"]}
              />
              <H3 className="max-w-[370px] text-white md:max-w-[485px]">
                <AnimatedTextWord
                  text="Skills, Experience, Education"
                  className="mr-1 uppercase"
                  darkWords={[false, true, false]}
                  marginView="-30% 0% -25% 0%"
                  loadingHeight="min-h-[80px] md:min-h-[100px]"
                />
              </H3>
              <Paragraph
                className="my-2 max-w-[520px] md:my-3"
                size="md"
                color="white"
                fontWeight="light"
              >
                C# and .NET on Azure, with AI engineering next to that. The
                jobs and studies behind it are listed here.
              </Paragraph>
              <div className="flex flex-wrap gap-2">
                <ButtonStyling
                  icon="arrow"
                  iconHover="eye"
                  color="gray"
                  onClick={() => {
                    setSubject("Skills");
                    if (myRef.current) {
                      myRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                >
                  Skills
                </ButtonStyling>
                <ButtonStyling
                  icon="arrow"
                  iconHover="eye"
                  color="gray"
                  onClick={() => {
                    setSubject("WorkExperience");
                    if (myRef.current) {
                      myRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                >
                  Work Experience
                </ButtonStyling>
                <ButtonStyling
                  icon="arrow"
                  iconHover="eye"
                  color="gray"
                  onClick={() => {
                    setSubject("School");
                    if (myRef.current) {
                      myRef.current.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }
                  }}
                >
                  Education
                </ButtonStyling>
              </div>
            </div>
          </div>
          <div className="col-span-1 mt-4 grid gap-2">
            {data.map((item: Card, index: number) => (
              <CardExperience
                key={index}
                title={item.title}
                text={item.text}
                icon={item.icon}
              >
                {item.subjectArray.map((subject, index: number) => (
                  <span
                    className="flex rounded-3xl border-[1px] border-black px-1 py-[2px] text-14 font-normal text-black md:text-12"
                    key={index}
                  >
                    {subject}
                  </span>
                ))}
              </CardExperience>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Experience;
