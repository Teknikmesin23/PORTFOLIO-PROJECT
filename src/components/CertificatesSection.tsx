import { useState } from 'react';
import { ArrowUpRight, Award, Expand, FileCheck2 } from 'lucide-react';
import { usePortfolioManagement } from '@/src/context/PortfolioManagementContext';
import { useLocale } from '@/src/context/PreferencesContext';
import { CERTIFICATES } from '@/src/data/portfolioData';
import {
  formatCounter,
  isOpenableDocumentUrl,
  type CertificateItem
} from '@/src/utils/portfolio';

interface CertificatesSectionProps {
  onSelectCertificate: (certificate: CertificateItem) => void;
}

export default function CertificatesSection({ onSelectCertificate }: CertificatesSectionProps) {
  const { language, t } = useLocale();
  const managed = usePortfolioManagement();
  const certificates = managed.entries('certificates', CERTIFICATES, (item) => item.id).map((item) => ({
    ...item,
    previewSrc: isOpenableDocumentUrl(item.previewSrc) ? item.previewSrc : '',
    url: isOpenableDocumentUrl(item.url) ? item.url : '',
  }));

  const [failedPreviews, setFailedPreviews] = useState<Record<string, boolean>>({});

  if (!managed.enabled('certificates') || certificates.length === 0) return null;

  return (
    <section
      id="certificates"
      aria-labelledby="certificates-heading"
      className="border-t border-[var(--border-line)] bg-[var(--bg-page)] py-20 text-[var(--text-ink)] lg:py-24"
    >
      <div className="ea-section-wrap">
        <div className="flex flex-col gap-5 border-b border-[var(--border-line)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="font-ea-mono mb-3 text-[11px] font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase">
              {t.certificates.eyebrow}
            </p>
            <h2
              id="certificates-heading"
              className="font-ea-display text-4xl leading-[0.94] font-black tracking-[-0.035em] uppercase sm:text-5xl lg:text-[56px]"
            >
              {t.certificates.heading}
            </h2>
          </div>

          <p className="max-w-md text-[14.5px] leading-[1.6] font-light text-[var(--text-muted)]">
            {t.certificates.lead}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:auto-rows-fr lg:grid-cols-3">
          {certificates.map((cert, index) => {
            const localized = t.certificates.items[cert.id];
            const displayTitle = managed.field('certificates', cert.id, 'displayTitle', localized?.displayTitle ?? cert.officialTitle);
            const categoryLabel = managed.field('certificates', cert.id, 'categoryLabel',
              localized?.categoryLabel ??
              (cert.category === 'accreditation'
                ? t.certificates.accreditationBadge
                : t.certificates.credentialBadge));
            const ctaLabel = managed.field('certificates', cert.id, 'ctaLabel', localized?.ctaLabel ?? 'View Credential');
            const showOfficialReference =
              language !== 'en' && displayTitle.trim() !== cert.officialTitle.trim();
            const isAccreditation = cert.category === 'accreditation';
            const previewKey = `${cert.id}:${cert.previewSrc}`;
            const previewBroken = !isOpenableDocumentUrl(cert.previewSrc) || Boolean(failedPreviews[previewKey]);
            const canOpenOriginal = isOpenableDocumentUrl(cert.url);

            return (
              <article
                key={cert.id}
                data-testid={`certificate-card-${cert.id}`}
                className="liquid-glass-card group flex h-full flex-col overflow-hidden rounded-[22px]"
              >
                {/* Live Framed Certificate Preview Stage */}
                <button
                  type="button"
                  data-testid={`certificate-preview-${cert.id}`}
                  onClick={() => onSelectCertificate(cert)}
                  aria-label={`${ctaLabel}: ${displayTitle}`}
                  className="group/thumb relative block aspect-[16/10] w-full shrink-0 overflow-hidden border-b border-[var(--border-line)]/75 bg-[var(--bg-muted)]/35 p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                >
                  {!previewBroken ? (
                    <img
                      src={cert.previewSrc}
                      alt={displayTitle}
                      width={960}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedPreviews((prev) => ({
                          ...prev,
                          [previewKey]: true
                        }))
                      }
                      className="h-full w-full rounded-[12px] border border-white/80 bg-white object-cover object-top shadow-[0_8px_20px_-8px_rgba(0,0,0,0.22)] transition-transform duration-200 ease-out group-hover/thumb:scale-[1.03] dark:border-white/15"
                    />
                  ) : (
                    <div className="liquid-glass-well flex h-full w-full flex-col items-center justify-center gap-2 rounded-[12px] px-4 text-center">
                      {isAccreditation ? (
                        <FileCheck2 className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                      ) : (
                        <Award className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
                      )}
                      <span className="font-ea-mono text-[11px] font-medium text-[var(--text-muted)] uppercase">
                        {displayTitle}
                      </span>
                    </div>
                  )}

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4.5 bottom-4.5 inline-flex h-7 w-7 items-center justify-center rounded-[3px] border border-white/20 bg-[#171412]/80 text-white opacity-0 transition-opacity duration-150 group-hover/thumb:opacity-100"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>

                {/* Certificate Metadata & Actions */}
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="font-ea-mono flex items-center justify-between gap-3 text-[11px] tracking-[0.13em] uppercase tabular-nums">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                        {isAccreditation ? (
                          <FileCheck2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        ) : (
                          <Award className="h-3 w-3 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {formatCounter(index, certificates.length)} · {categoryLabel}
                        </span>
                      </span>
                      <span className="shrink-0 text-[var(--text-muted)]">{cert.year}</span>
                    </div>

                    <h3 className="font-ea-display mt-3 text-[19px] leading-[1.15] font-black tracking-[-0.02em] text-balance text-[var(--text-ink)] uppercase">
                      {displayTitle}
                    </h3>

                    {showOfficialReference && (
                      <p className="mt-1.5 text-[12px] leading-[1.45] font-light text-[var(--text-muted)]">
                        <span className="font-medium">{t.certificates.officialTitleLabel}: </span>
                        {cert.officialTitle}
                      </p>
                    )}

                    <p className="mt-2 text-[13.5px] leading-[1.52] font-light text-[var(--text-ink)]/82">
                      {cert.issuer}
                    </p>

                    {(cert.score || cert.certificateNo) && (
                      <div className="font-ea-mono mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-[var(--text-ink)] tabular-nums">
                        {cert.score && (
                          <span>
                            <span className="text-[var(--text-muted)]">
                              {t.certificates.scoreLabel}:{' '}
                            </span>
                            <strong className="font-bold text-[var(--accent-text)]">{cert.score}</strong>
                          </span>
                        )}
                        {cert.certificateNo && (
                          <span className="break-all">
                            <span className="text-[var(--text-muted)]">
                              {t.certificates.certNoLabel}:{' '}
                            </span>
                            <span className="font-medium">{cert.certificateNo}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[var(--border-line)] pt-4">
                    <button
                      type="button"
                      data-testid={`certificate-btn-${cert.id}`}
                      onClick={() => onSelectCertificate(cert)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--text-ink)] px-4 py-2 text-[11px] font-semibold tracking-[0.12em] whitespace-nowrap text-[var(--bg-page)] uppercase shadow-[0_10px_22px_-12px_rgba(20,18,16,0.45)] transition-colors hover:bg-[var(--accent)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span>{ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>

                    {canOpenOriginal && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid={`certificate-doc-link-${cert.id}`}
                        className="font-ea-mono inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.1em] whitespace-nowrap text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent)]"
                      >
                        <span>{t.certificates.openDocumentShort}</span>
                        <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
