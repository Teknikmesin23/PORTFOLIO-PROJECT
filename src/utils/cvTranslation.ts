import type {
  CustomCvDraft,
  CvContentLanguage,
  CvStudioSection,
  CvTranslatedSectionContent,
  CvTranslatedVersion,
  TranslationMethodStatus,
} from '@/src/data/customCv';

export interface OnDeviceTranslatorInstance {
  translate(input: string): Promise<string>;
  destroy?: () => void;
}

export interface OnDeviceTranslatorApi {
  availability?: (opts: {
    sourceLanguage: string;
    targetLanguage: string;
  }) => Promise<string>;
  create: (opts: {
    sourceLanguage: string;
    targetLanguage: string;
  }) => Promise<OnDeviceTranslatorInstance>;
}

export interface TranslationExecutionOptions {
  targetLanguage: CvContentLanguage;
  scopeSectionId?: string | 'all';
  consentExternal?: boolean;
  onDeviceApi?: OnDeviceTranslatorApi | null;
  externalEndpoint?: string | null;
  externalTranslateFn?: (
    texts: string[],
    sourceLanguage: CvContentLanguage,
    targetLanguage: CvContentLanguage
  ) => Promise<string[]>;
}

export type TranslationAttemptResult =
  | {
      status: 'success';
      method: TranslationMethodStatus;
      nextDraft: CustomCvDraft;
      translatedSectionCount: number;
    }
  | {
      status: 'same-language';
    }
  | {
      status: 'needs-external-consent';
      onDeviceReason: 'unsupported' | 'pair-unavailable';
      segmentsCount: number;
      previewItems: string[];
      externalConfigured: boolean;
    }
  | {
      status: 'external-unconnected';
      onDeviceReason: 'unsupported' | 'pair-unavailable';
    }
  | {
      status: 'error';
      message: string;
    };

export function protectTranslatableText(input: string): {
  masked: string;
  tokens: string[];
} {
  const tokens: string[] = [];
  const pushToken = (match: string) => {
    const idx = tokens.length;
    tokens.push(match);
    return `[[NT_${idx}]]`;
  };

  // Preserve URLs, emails, ISO/formatted dates, version codes, numbers with units/percentages/GPAs
  const pattern =
    /(https?:\/\/\S+|www\.\S+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|\b\d{4}\s*[–\-—/]\s*(?:\d{4}|Present|Sekarang|Now)\b|\b(?:Jan|Feb|Mar|Apr|May|Mei|Jun|Jul|Aug|Agu|Sep|Oct|Okt|Nov|Dec|Des)\s+\d{4}\b|\b\d+(?:[.,/]\d+)*%?\b)/gi;

  const masked = input.replace(pattern, (m) => pushToken(m));
  return { masked, tokens };
}

export function restoreProtectedText(translated: string, tokens: string[]): string {
  return translated.replace(/\[\[\s*NT_(\d+)\s*\]\]/g, (full, idxStr) => {
    const idx = Number(idxStr);
    return Number.isInteger(idx) && tokens[idx] !== undefined ? tokens[idx] : full;
  });
}

function getBcp47Candidates(lang: CvContentLanguage): string[] {
  if (lang === 'zh-CN') return ['zh-CN', 'zh-Hans', 'zh'];
  return [lang];
}

export function detectBrowserOnDeviceTranslator(): OnDeviceTranslatorApi | null {
  const g = globalThis as unknown as {
    Translator?: OnDeviceTranslatorApi;
    ai?: { translator?: OnDeviceTranslatorApi };
  };
  if (g.Translator && typeof g.Translator.create === 'function') {
    return g.Translator;
  }
  if (g.ai?.translator && typeof g.ai.translator.create === 'function') {
    return g.ai.translator;
  }
  return null;
}

export async function checkOnDevicePairSupport(
  sourceLanguage: CvContentLanguage,
  targetLanguage: CvContentLanguage,
  api: OnDeviceTranslatorApi | null = detectBrowserOnDeviceTranslator()
): Promise<{
  supported: boolean;
  reason?: 'unsupported' | 'pair-unavailable';
  resolvedSource?: string;
  resolvedTarget?: string;
}> {
  if (!api || typeof api.create !== 'function') {
    return { supported: false, reason: 'unsupported' };
  }

  const srcCandidates = getBcp47Candidates(sourceLanguage);
  const tgtCandidates = getBcp47Candidates(targetLanguage);

  if (typeof api.availability !== 'function') {
    return {
      supported: true,
      resolvedSource: srcCandidates[0],
      resolvedTarget: tgtCandidates[0],
    };
  }

  for (const s of srcCandidates) {
    for (const t of tgtCandidates) {
      try {
        const status = await Promise.race([
          api.availability({
            sourceLanguage: s,
            targetLanguage: t,
          }),
          new Promise<string>((resolve) =>
            setTimeout(() => resolve('timeout'), 1500)
          ),
        ]);
        if (status === 'available' || status === 'readily') {
          return {
            supported: true,
            resolvedSource: s,
            resolvedTarget: t,
          };
        }
      } catch {
        // try next BCP-47 variant
      }
    }
  }

  return { supported: false, reason: 'pair-unavailable' };
}

interface TextSlot {
  assign: (value: string) => void;
  original: string;
}

function collectTranslatableFields(
  draft: CustomCvDraft,
  targetSectionId: string | 'all'
): {
  cloneOverrides: Record<string, CvTranslatedSectionContent>;
  targetRoleHolder: { value: string };
  locationHolder: { value: string };
  slots: TextSlot[];
  previewItems: string[];
  targetSectionIds: string[];
} {
  const cloneOverrides: Record<string, CvTranslatedSectionContent> = {};
  const slots: TextSlot[] = [];
  const previewItems: string[] = [];
  const targetSectionIds: string[] = [];

  const targetRoleHolder = { value: draft.identity.targetRole };
  const locationHolder = { value: draft.identity.location };

  const addSlot = (original: string, assign: (value: string) => void) => {
    const trimmed = original.trim();
    if (!trimmed) return;
    slots.push({ original: trimmed, assign });
  };

  if (targetSectionId === 'all') {
    if (draft.identity.targetRole.trim()) {
      previewItems.push(draft.identity.targetRole.trim());
      addSlot(draft.identity.targetRole, (v) => {
        targetRoleHolder.value = v;
      });
    }
    if (draft.identity.location.trim()) {
      addSlot(draft.identity.location, (v) => {
        locationHolder.value = v;
      });
    }
  }

  const chosenSections =
    targetSectionId === 'all'
      ? draft.sections
      : draft.sections.filter((s) => s.id === targetSectionId);

  for (const sec of chosenSections) {
    targetSectionIds.push(sec.id);
    previewItems.push(sec.title);

    const ov: CvTranslatedSectionContent = {
      title: sec.title,
      text: sec.text,
      bullets: sec.bullets.map((b) => ({ ...b })),
      skillGroups: sec.skillGroups.map((sg) => ({ ...sg })),
      entries: sec.entries.map((ent) => ({
        ...ent,
        bullets: ent.bullets.map((b) => ({ ...b })),
      })),
    };

    addSlot(ov.title, (v) => {
      ov.title = v;
    });

    if (sec.format === 'paragraph') {
      addSlot(ov.text, (v) => {
        ov.text = v;
      });
    } else if (sec.format === 'bullets') {
      ov.bullets.forEach((b) => {
        addSlot(b.text, (v) => {
          b.text = v;
        });
      });
    } else if (sec.format === 'skills') {
      ov.skillGroups.forEach((sg) => {
        addSlot(sg.category, (v) => {
          sg.category = v;
        });
        // Preserve technical tool tokens when comma-separated in engineering skills,
        // while still translating descriptive phrases if needed
        if (sec.kind === 'languages' || sg.items.includes(' ')) {
          addSlot(sg.items, (v) => {
            sg.items = v;
          });
        }
      });
    } else if (sec.format === 'entries') {
      ov.entries.forEach((ent) => {
        // Keep subtitle (institution/company), period (dates), and link verbatim!
        addSlot(ent.title, (v) => {
          ent.title = v;
        });
        addSlot(ent.description, (v) => {
          ent.description = v;
        });
        ent.bullets.forEach((b) => {
          addSlot(b.text, (v) => {
            b.text = v;
          });
        });
      });
    }

    cloneOverrides[sec.id] = ov;
  }

  return {
    cloneOverrides,
    targetRoleHolder,
    locationHolder,
    slots,
    previewItems,
    targetSectionIds,
  };
}

export function applyTranslatedSectionUpdates(
  draft: CustomCvDraft,
  targetLanguage: CvContentLanguage,
  incomingOverrides: Record<string, CvTranslatedSectionContent>,
  updatedRoleAndLoc: { targetRole?: string; location?: string },
  method: TranslationMethodStatus,
  scopeSectionId: string | 'all' = 'all'
): CustomCvDraft {
  const prevVersion: CvTranslatedVersion = draft.translations[targetLanguage] ?? {
    language: targetLanguage,
    targetRole: draft.identity.targetRole,
    location: draft.identity.location,
    sectionOverrides: {},
    manuallyEditedSectionIds: [],
    method,
    updatedAt: new Date().toISOString(),
  };

  const editedSet = new Set(prevVersion.manuallyEditedSectionIds);
  const nextOverrides: Record<string, CvTranslatedSectionContent> = {
    ...prevVersion.sectionOverrides,
  };

  for (const [secId, content] of Object.entries(incomingOverrides)) {
    nextOverrides[secId] = content;
    // Only clear manual edit flag for the explicitly targeted section(s)
    if (scopeSectionId === 'all' || scopeSectionId === secId) {
      editedSet.delete(secId);
    }
  }

  return {
    ...draft,
    cvLanguage: targetLanguage,
    translations: {
      ...draft.translations,
      [targetLanguage]: {
        language: targetLanguage,
        targetRole:
          scopeSectionId === 'all' && updatedRoleAndLoc.targetRole !== undefined
            ? updatedRoleAndLoc.targetRole
            : prevVersion.targetRole || draft.identity.targetRole,
        location:
          scopeSectionId === 'all' && updatedRoleAndLoc.location !== undefined
            ? updatedRoleAndLoc.location
            : prevVersion.location || draft.identity.location,
        sectionOverrides: nextOverrides,
        manuallyEditedSectionIds: Array.from(editedSet),
        method,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

export function createManualLanguageVersion(
  draft: CustomCvDraft,
  targetLanguage: CvContentLanguage
): CustomCvDraft {
  if (targetLanguage === draft.sourceLanguage) {
    return {
      ...draft,
      cvLanguage: targetLanguage,
    };
  }

  const existing = draft.translations[targetLanguage];
  if (existing) {
    return {
      ...draft,
      cvLanguage: targetLanguage,
    };
  }

  const overrides: Record<string, CvTranslatedSectionContent> = {};
  for (const sec of draft.sections) {
    overrides[sec.id] = {
      title: sec.title,
      text: sec.text,
      bullets: sec.bullets.map((b) => ({ ...b })),
      skillGroups: sec.skillGroups.map((sg) => ({ ...sg })),
      entries: sec.entries.map((ent) => ({
        ...ent,
        bullets: ent.bullets.map((b) => ({ ...b })),
      })),
    };
  }

  return {
    ...draft,
    cvLanguage: targetLanguage,
    translations: {
      ...draft.translations,
      [targetLanguage]: {
        language: targetLanguage,
        targetRole: draft.identity.targetRole,
        location: draft.identity.location,
        sectionOverrides: overrides,
        manuallyEditedSectionIds: [],
        method: 'manual',
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

function getConfiguredExternalEndpoint(explicit?: string | null): string | null {
  if (explicit !== undefined) return explicit;
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const url = env?.VITE_CV_TRANSLATE_ENDPOINT?.trim();
    return url ? url : null;
  } catch {
    return null;
  }
}

export async function translateCvContent(
  draft: CustomCvDraft,
  options: TranslationExecutionOptions
): Promise<TranslationAttemptResult> {
  const sourceLanguage = draft.sourceLanguage;
  const targetLanguage = options.targetLanguage;
  const scopeSectionId = options.scopeSectionId ?? 'all';

  if (targetLanguage === sourceLanguage) {
    return { status: 'same-language' };
  }

  const collected = collectTranslatableFields(draft, scopeSectionId);
  const api =
    options.onDeviceApi !== undefined
      ? options.onDeviceApi
      : detectBrowserOnDeviceTranslator();

  // 1. Prioritize on-device browser translation if language pair is supported
  const onDeviceCheck = await checkOnDevicePairSupport(
    sourceLanguage,
    targetLanguage,
    api
  );

  if (onDeviceCheck.supported && api) {
    let instance: OnDeviceTranslatorInstance | null = null;
    try {
      instance = await api.create({
        sourceLanguage: onDeviceCheck.resolvedSource ?? sourceLanguage,
        targetLanguage: onDeviceCheck.resolvedTarget ?? targetLanguage,
      });

      for (const slot of collected.slots) {
        const { masked, tokens } = protectTranslatableText(slot.original);
        const rawOut = await instance.translate(masked);
        slot.assign(restoreProtectedText(rawOut, tokens));
      }

      const nextDraft = applyTranslatedSectionUpdates(
        draft,
        targetLanguage,
        collected.cloneOverrides,
        {
          targetRole: collected.targetRoleHolder.value,
          location: collected.locationHolder.value,
        },
        'on-device',
        scopeSectionId
      );

      return {
        status: 'success',
        method: 'on-device',
        nextDraft,
        translatedSectionCount: collected.targetSectionIds.length,
      };
    } catch (err) {
      return {
        status: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'On-device translator failed during translation.',
      };
    } finally {
      instance?.destroy?.();
    }
  }

  const onDeviceReason = onDeviceCheck.reason ?? 'unsupported';
  const configuredEndpoint = getConfiguredExternalEndpoint(options.externalEndpoint);
  const hasExternalHandler =
    typeof options.externalTranslateFn === 'function' || Boolean(configuredEndpoint);

  // 2. Ask explicit user consent before sending any section externally
  if (!options.consentExternal) {
    return {
      status: 'needs-external-consent',
      onDeviceReason,
      segmentsCount: collected.slots.length,
      previewItems: collected.previewItems.slice(0, 6),
      externalConfigured: hasExternalHandler,
    };
  }

  // 3. Honest error if external service is not connected (never simulate!)
  if (!hasExternalHandler) {
    return {
      status: 'external-unconnected',
      onDeviceReason,
    };
  }

  try {
    const maskedInputs = collected.slots.map((s) => protectTranslatableText(s.original));
    const textsToSend = maskedInputs.map((m) => m.masked);

    let translatedTexts: string[];
    if (options.externalTranslateFn) {
      translatedTexts = await options.externalTranslateFn(
        textsToSend,
        sourceLanguage,
        targetLanguage
      );
    } else if (configuredEndpoint) {
      const response = await fetch(configuredEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceLanguage,
          targetLanguage,
          segments: textsToSend,
        }),
      });
      if (!response.ok) {
        throw new Error(`Translation service returned status ${response.status}`);
      }
      const data = (await response.json()) as { translations?: string[] };
      if (!Array.isArray(data.translations)) {
        throw new Error('Invalid response format from translation service');
      }
      translatedTexts = data.translations;
    } else {
      return {
        status: 'external-unconnected',
        onDeviceReason,
      };
    }

    collected.slots.forEach((slot, idx) => {
      const rawOut = translatedTexts[idx];
      if (typeof rawOut === 'string') {
        slot.assign(restoreProtectedText(rawOut, maskedInputs[idx].tokens));
      }
    });

    const nextDraft = applyTranslatedSectionUpdates(
      draft,
      targetLanguage,
      collected.cloneOverrides,
      {
        targetRole: collected.targetRoleHolder.value,
        location: collected.locationHolder.value,
      },
      'external',
      scopeSectionId
    );

    return {
      status: 'success',
      method: 'external',
      nextDraft,
      translatedSectionCount: collected.targetSectionIds.length,
    };
  } catch (err) {
    return {
      status: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'External translation request failed.',
    };
  }
}

export function getUntranslatedTargetSections(
  draft: CustomCvDraft,
  targetLanguage: CvContentLanguage
): CvStudioSection[] {
  if (targetLanguage === draft.sourceLanguage) return [];
  const version = draft.translations[targetLanguage];
  if (!version) return draft.sections;
  return draft.sections.filter((s) => !version.sectionOverrides[s.id]);
}
