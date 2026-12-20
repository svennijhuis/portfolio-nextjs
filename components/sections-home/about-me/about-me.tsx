import InViewFadeIn from "@/components/animation/inview-fade-in";
import RotateOnScroll from "@/components/animation/rotate-onscroll";
import LinkStyling from "@/components/buttons/link-styling";
import Paragraph from "@/components/text/paragraph";
import TitleSmall from "@/components/text/title-small";
import CloudIcon from "@/public/icons/background/cloud";
import Image from "next/image";
import ImageProfile from "../../../public/images/sven.webp";

const AboutMe = () => {
  return (
    <section
      id="about-me"
      className="container relative grid grid-cols-1 gap-2 overflow-hidden md:grid-cols-2 md:gap-5"
    >
      <article className="col-span-1 mt-8 flex justify-between md:mt-12">
        <TitleSmall>About me</TitleSmall>
        <InViewFadeIn delay={0.8} time={0.8}>
          <Image
            className="mr-3 aspect-square h-[125px] w-[125px] rounded-full object-cover md:h-[150px] md:w-[150px]"
            src={ImageProfile}
            width={150}
            height={150}
            alt="Sven Nijhuis"
          />
        </InViewFadeIn>
        <RotateOnScroll className="absolute bottom-[-100px] left-[-100px] -z-[2] h-[250px] w-[250px] opacity-20 md:h-[375px] md:w-[375px]">
          <CloudIcon />
        </RotateOnScroll>
      </article>
      <article className="col-span-1 mb-8 max-w-[520px] md:my-12">
        <InViewFadeIn delay={0.8} time={0.8}>
          <Paragraph
            className="mb-2 md:mb-3"
            size="md"
            color="black"
            fontWeight="normal"
          >
            I'm Sven Nijhuis, a backend developer based in Hoorn,
            Netherlands.
          </Paragraph>
          <Paragraph
            className="mb-2 md:mb-3"
            size="md"
            color="black"
            fontWeight="light"
          >
            My day-to-day work is C# and .NET on Azure. At Transavia I build
            backend applications and APIs for boarding pass, baggage drop-off
            and Flying Blue. I also build automations for a code factory:
            GitHub agentic workflow templates on self-hosted runners,
            sandboxes and network policies, with strict identity and
            least-privilege permissions. I build MCP services with domain
            knowledge and scoped access control, plus agent skills for an
            internal plugin marketplace for AI providers, skills and agents. I
            verify agent-written code with TLA+, linting rules and automated
            tests.
            <br />
            <br />
            nstack is my open source set of agent skills, including code
            audits, test design and state-flow checks with TLA+, for Claude
            Code, Codex, Cursor and GitHub Copilot. I still use TypeScript,
            React, Next.js, Node.js, NestJS, Express and PHP when a project
            needs them.
            <br />
            <br />
            I have run 4 marathons. I play tennis. High-level competitive
            cycling taught me discipline, perseverance and clear communication
            under pressure.
          </Paragraph>
          <LinkStyling href="/#blog" icon="arrow" iconHover="eye" color="gray">
            Read the blog
          </LinkStyling>
        </InViewFadeIn>
      </article>
    </section>
  );
};
export default AboutMe;
