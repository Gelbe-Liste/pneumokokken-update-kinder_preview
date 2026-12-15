import ContentCard from "./ContentCard";
import InlineGraphic from "./InlineGraphic";
import { sanitizeDestinationPath, trackEvent } from "../tracking/piano";

export default function CtaContent({ page, project, onOpenGraphic }) {
  const cta = page.primaryCta;
  const hasInlineGraphic = Boolean(page.inlineImage);
  const pageName = project.meta.analytics.page;

  const onCta = () => {
    if (!cta?.url) return;
    trackEvent("click.action", {
      pop_in_type: "CTA",
      pop_in_name: cta.label,
      click: "Open external link",
      page: pageName,
      chapter_id: page.id,
      element_id: cta.analyticsId || cta.destinationId || `${page.id}-primary-cta`,
      destination_path: sanitizeDestinationPath(cta.url),
      trigger_source: "chapter"
    });
  };

  return (
    <ContentCard wide className="cme-content-card">
      <p className="page-kicker">{page.kicker}</p>
      <h2>{page.title}</h2>
      {page.subtitle && <p className="page-subtitle">{page.subtitle}</p>}
      {page.inlineImage && <InlineGraphic src={page.inlineImage} alt={page.inlineImageAlt || page.title} className="inline-figure--chapter cme-cta-visual" onOpenGraphic={onOpenGraphic} />}
      {page.badges?.length > 0 && <div className="cme-badges" aria-label="CME-Merkmale">{page.badges.map((badge) => <span key={badge}>{badge}</span>)}</div>}
      {page.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      {page.experts?.length > 0 && (
        <section className="experts-teaser" aria-label={page.expertsHeading || "Experten"}>
          {page.expertsHeading && <h3 className="experts-teaser__heading">{page.expertsHeading}</h3>}
          <div className="experts-teaser__grid">
            {page.experts.map((expert) => (
              <article key={expert.name} className="expert-card">
                <div className="expert-card__identity">
                  <img className="expert-card__image" src={expert.image} alt={expert.alt || expert.name} loading="lazy" width="96" height="96" />
                  <div className="expert-card__body">
                    <h4>{expert.name}</h4>
                    {expert.role && <p className="expert-card__role">{expert.role}</p>}
                  </div>
                </div>
                <div className="expert-card__lecture">
                  <span className="expert-card__part">{expert.part}</span>
                  <p className="expert-card__focus">{expert.focus}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {page.topicsHeading && <h3 className="cme-section-heading">{page.topicsHeading}</h3>}
      {page.bullets?.length > 0 && <ul className="editorial-list cme-bullet-list">{page.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
      {cta?.url && <div className="cta-row cta-row--final"><a className="primary-cta primary-cta--cme" href={cta.url} target="_blank" rel="noreferrer" onClick={onCta}>{cta.label}</a></div>}
      {page.note && <p className="editorial-quote cme-certification-note">{page.note}</p>}
      {onOpenGraphic && !hasInlineGraphic && <div className="graphic-open-row"><button type="button" className="graphic-open-button" onClick={onOpenGraphic} aria-label="Grafik öffnen"><span className="graphic-open-button__icon" aria-hidden="true">⌕</span><span>Grafik öffnen</span></button></div>}
    </ContentCard>
  );
}
