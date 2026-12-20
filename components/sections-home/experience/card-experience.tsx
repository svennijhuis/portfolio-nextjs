import ButtonStyling from "@/components/buttons/button-styling";
import Paragraph from "@/components/text/paragraph";
import ArrowIcon from "@/public/icons/arrow-icon";
import BookIcon from "@/public/icons/book-icon";
import DevelopmentIcon from "@/public/icons/development-icon";
import EyeIcon from "@/public/icons/eye-icon";
import GridIcon from "@/public/icons/grid-icon";
import MailIcon from "@/public/icons/mail-icon";
import PhoneIcon from "@/public/icons/phone-icon";
import ScreenIcon from "@/public/icons/screen-icon";
import WorkIcon from "@/public/icons/work-icon";
import clsx from "clsx";
import * as React from "react";
import styles from "./card-experience.module.scss";

interface CardExperienceProps extends React.HTMLProps<HTMLDivElement> {
  children: React.ReactNode;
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
}

const MD_BREAKPOINT_PX = 768;
// Two full preview lines plus the paragraph's bottom padding.
const COLLAPSED_PREVIEW_MOBILE_PX = 54;
const COLLAPSED_PREVIEW_MD_PX = 44;

function getCollapsedPreviewHeight() {
  if (typeof window === "undefined") {
    return COLLAPSED_PREVIEW_MOBILE_PX;
  }

  return window.innerWidth >= MD_BREAKPOINT_PX
    ? COLLAPSED_PREVIEW_MD_PX
    : COLLAPSED_PREVIEW_MOBILE_PX;
}

const CardExperience = React.forwardRef<HTMLDivElement, CardExperienceProps>(
  ({ children, title, text, icon, ...props }, ref) => {
    const [isExpanded, setIsExpanded] = React.useState(false);
    const [showReadMore, setShowReadMore] = React.useState(false);
    const [contentHeight, setContentHeight] = React.useState(0);
    const contentRef = React.useRef<HTMLDivElement>(null);
    const previewRef = React.useRef<HTMLDivElement>(null);

    const measureOverflow = React.useCallback(() => {
      const content = contentRef.current;
      const preview = previewRef.current;
      if (!content || !preview) return;

      const fullHeight = content.scrollHeight;
      setContentHeight(fullHeight);

      if (isExpanded) {
        setShowReadMore(fullHeight > getCollapsedPreviewHeight() + 1);
        return;
      }

      setShowReadMore(preview.scrollHeight > preview.clientHeight + 1);
    }, [isExpanded]);

    React.useEffect(() => {
      setIsExpanded(false);
    }, [text, title]);

    React.useEffect(() => {
      measureOverflow();

      const content = contentRef.current;
      const preview = previewRef.current;
      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => measureOverflow())
          : null;

      if (content) resizeObserver?.observe(content);
      if (preview) resizeObserver?.observe(preview);

      window.addEventListener("resize", measureOverflow);
      void document.fonts?.ready.then(measureOverflow);

      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener("resize", measureOverflow);
      };
    }, [text, title, measureOverflow]);

    React.useEffect(() => {
      const handleScroll = () => {
        if (window.scrollY > 500 && isExpanded) {
          setIsExpanded(false);
        }
      };

      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }, [isExpanded]);

    return (
      <article
        {...props}
        ref={ref}
        className={clsx(
          "sticky top-10 flex h-auto min-h-[220px] flex-col rounded-2xl border-[1px] border-black/20 bg-gray p-[15px] transition-all duration-500 ease-in-out md:top-[200px] md:min-h-[245px] md:p-2"
        )}
      >
        <div className="flex shrink-0 gap-1 md:gap-2">
          <div
            className={clsx(
              "flex h-[65px] w-[65px] shrink-0 items-center justify-center rounded-lg bg-softBlack p-1",
              styles.icon
            )}
          >
            {icon === "arrow" ? (
              <ArrowIcon />
            ) : icon === "book" ? (
              <BookIcon />
            ) : icon === "development" ? (
              <DevelopmentIcon />
            ) : icon === "eye" ? (
              <EyeIcon />
            ) : icon === "grid" ? (
              <GridIcon />
            ) : icon === "mail" ? (
              <MailIcon />
            ) : icon === "phone" ? (
              <PhoneIcon />
            ) : icon === "screen" ? (
              <ScreenIcon />
            ) : icon === "work" ? (
              <WorkIcon />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h4 className="mb-1 text-18 leading-24 font-medium text-black md:text-20 md:leading-26">
              {title}
            </h4>
            <div className="flex flex-wrap gap-1">{children}</div>
          </div>
        </div>

        {/* Text section with Read More functionality */}
        <div
          ref={previewRef}
          className={clsx(
            "relative mt-1 shrink-0 overflow-hidden transition-[max-height] duration-500 ease-in-out",
            !isExpanded && "max-h-[54px] md:max-h-[44px]"
          )}
          style={
            isExpanded
              ? { maxHeight: `${Math.max(contentHeight, 1) + 24}px` }
              : undefined
          }
        >
          <div ref={contentRef} className="transition-all duration-500">
            <Paragraph
              className="pr-1 pb-[5px]"
              size="sm"
              color="black"
              fontWeight="light"
            >
              {text}
            </Paragraph>
          </div>
        </div>

        {showReadMore && (
          <div className="mt-auto shrink-0 pt-1">
            <ButtonStyling
              color="black"
              icon="arrow"
              iconHover="eye"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? "Show Less" : "Read More"}
            </ButtonStyling>
          </div>
        )}
      </article>
    );
  }
);

CardExperience.displayName = "Card";

export default CardExperience;
