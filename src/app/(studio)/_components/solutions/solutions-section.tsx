import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { solutions, solutionThemes } from "./solutions";
import Image, { getImageProps } from "next/image";
import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import { SiteReveal } from "@/components/layout/site-reveal";

type SolutionCardImageProps = {
  src: string;
  alt: string;
  srcMobile?: string;
};

const cardImageSizes = "(width < 64rem) min(78vw, 22rem), 25vw";

function SolutionCardImage({ src, alt, srcMobile }: SolutionCardImageProps) {
  const common = {
    alt,
    fill: true,
    sizes: cardImageSizes,
    className: "object-cover",
    draggable: false,
  };

  if (!srcMobile) {
    return <Image {...common} src={src} alt={alt} />;
  }

  const { props: desktop } = getImageProps({ ...common, src });
  const { props: mobile } = getImageProps({ ...common, src: srcMobile });

  return (
    <picture>
      <source
        media="(width < 64rem)"
        srcSet={mobile.srcSet ?? mobile.src}
        sizes={mobile.sizes}
      />
      <img {...desktop} alt="Изображение секции" />
    </picture>
  );
}

export function SolutionsSection() {
  return (
    <SiteSection id="solutions" className="relative isolate">
      {solutions.map((solution, index) => (
        <Fragment key={solution.title}>
          <article
            style={{ zIndex: index + 1 }}
            className={cn(
              "sticky top-0 flex h-dvh w-full flex-col items-center",
              solutionThemes[index % solutionThemes.length],
            )}
          >
            <SiteContainer
              className={cn("h-full min-h-0 p-5", "md:p-5 lg:p-10")}
            >
              <div className="flex h-full min-h-0 flex-col justify-between gap-4 md:gap-0">
                <div
                  className={cn(
                    "flex max-w-full flex-col gap-4",
                    "lg:max-w-2/3",
                  )}
                >
                  <SiteReveal>
                    <h2
                      className={cn(
                        "font-display text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
                        "lg:text-4xl",
                        "xl:text-6xl",
                      )}
                    >
                      {solution.title}
                    </h2>
                  </SiteReveal>

                  {/* Варианты услуг */}
                  <SiteReveal>
                    <div className="flex flex-wrap gap-2">
                      {solution.options.map((option) => (
                        <span
                          key={option}
                          className={cn(
                            "rounded-full border border-current/25 px-2 py-1 text-sm",
                            "lg:px-4",
                          )}
                        >
                          {option}
                        </span>
                      ))}
                    </div>
                  </SiteReveal>

                  {/* Описание */}
                  <SiteReveal>
                    <p className={cn("text-lg", "md:text-xl", "lg:text-2xl")}>
                      {solution.description}
                    </p>
                  </SiteReveal>

                  {/* CTA */}
                  <SiteReveal>
                    <div className="mt-4">
                      <Link
                        href={solution.action.href}
                        className={cn(
                          "inline-flex items-center justify-center gap-2",
                          "rounded-full px-6 py-3",
                          "text-sm font-medium",
                          "transition-opacity hover:opacity-80",
                          solution.action.bgColor,
                          solution.action.textColor,
                        )}
                      >
                        {solution.action.label}
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </SiteReveal>
                </div>
                <div
                  role="region"
                  aria-label={`Примеры интерьеров: ${solution.title}`}
                  tabIndex={0}
                  className={cn(
                    "-mx-5 flex min-w-0 shrink-0 items-start gap-3 overflow-x-auto overflow-y-hidden px-5 pb-16",
                    "snap-x snap-mandatory scroll-px-5 overscroll-x-contain overscroll-y-auto",
                    "scrollbar-none [&::-webkit-scrollbar]:hidden",
                    "lg:mx-0 lg:grid lg:w-full lg:snap-none lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0",
                  )}
                >
                  {solution.images &&
                    solution.images.map((image, index) => (
                      <SiteReveal
                        key={image.alt}
                        delayMs={(index + 1) * 50}
                        variant="fade"
                        className={cn(
                          "relative aspect-3/2 w-[78vw] max-w-88 shrink-0 snap-start overflow-hidden rounded-2xl",
                          "lg:aspect-4/5 lg:w-full lg:max-w-none",
                        )}
                      >
                        <SolutionCardImage {...image} />
                      </SiteReveal>
                    ))}
                  {solution.covers &&
                    solution.covers.map((cover, index) => (
                      <SiteReveal
                        key={cover.title}
                        delayMs={index * 150}
                        variant="fade"
                        className={cn(
                          "relative aspect-3/2 w-[78vw] max-w-88 shrink-0 snap-start overflow-hidden rounded-2xl bg-[#EAE4DF] p-3",
                          "lg:aspect-4/5 lg:w-full lg:max-w-none lg:p-5",
                        )}
                      >
                        <div
                          className={cn(
                            "bg-brand-milk flex h-full w-full flex-col p-3 lg:p-6",
                            "group-odd:-rotate-4",
                            "group-even:rotate-4",
                            "transition-transform duration-300 group-hover:rotate-0",
                          )}
                        >
                          <span className="font-display text-brand-terracota text-base font-medium lg:text-xl">
                            POLE
                          </span>
                          <span className="text-brand-charcoal font-display mt-2 mb-auto text-sm leading-tight lg:mt-4 lg:text-lg">
                            {cover.title}
                          </span>
                          <div className="hidden lg:mb-[45%] lg:flex lg:flex-col lg:gap-5">
                            <i className="border-brand-charcoal/30 h-1 border-b"></i>
                            <i className="border-brand-charcoal/30 h-1 border-b"></i>
                            <i className="border-brand-charcoal/30 h-1 border-b"></i>
                          </div>
                        </div>
                      </SiteReveal>
                    ))}
                </div>
              </div>
            </SiteContainer>
          </article>
          {index < solutions.length - 1 && (
            <div aria-hidden="true" className="h-[50dvh] w-full shrink-0" />
          )}
        </Fragment>
      ))}
    </SiteSection>
  );
}
