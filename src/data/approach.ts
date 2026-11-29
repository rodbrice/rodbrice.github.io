import type { Locale } from "../i18n/locales.ts";

/** One text per locale; TypeScript rejects a missing translation. */
type Localized = Record<Locale, string>;

/*
 * The work each step of "How I work" produces, shown in a window beside it.
 * Every line summarises a fact already published: the field operations case
 * (src/content/projects/<locale>/field-operations.md) and the public
 * facture-qr repository. Code, file and test names stay in English.
 */

const FIELD_OPERATIONS: Localized = {
  en: "Field operations",
  pt: "Operações de campo",
  fr: "Opérations de chantier",
};

const PUBLIC_REPOSITORY: Localized = {
  en: "facture-qr · public repository",
  pt: "facture-qr · repositório público",
  fr: "facture-qr · dépôt public",
};

const UNDERSTAND = {
  today: { en: "Today", pt: "Hoje", fr: "Aujourd’hui" },
  todayLine: {
    en: "Paper reports, re-typed into spreadsheets",
    pt: "Relatórios em papel, redigitados em planilhas",
    fr: "Rapports papier, ressaisis dans des tableurs",
  },
  decisions: {
    en: "Recorded decisions",
    pt: "Decisões registradas",
    fr: "Décisions consignées",
  },
  decisionLines: [
    {
      en: "Closed month: a change asks for a reason",
      pt: "Mês fechado: uma mudança exige um motivo",
      fr: "Mois clôturé : une modification demande un motif",
    },
    {
      en: "Signed paper corrected: the signature drops, print and sign again",
      pt: "Papel assinado corrigido: a assinatura cai, imprimir e assinar de novo",
      fr: "Papier signé corrigé : la signature tombe, réimprimer et signer",
    },
    {
      en: "Below cost: a warning that never blocks",
      pt: "Custo não coberto: um alerta que nunca bloqueia",
      fr: "Coût non couvert : une alerte qui ne bloque jamais",
    },
  ],
} satisfies Record<string, Localized | Localized[]>;

const PROTOTYPE = {
  fields: [
    { en: "Crew", pt: "Equipe", fr: "Équipe" },
    { en: "Hours", pt: "Horas", fr: "Heures" },
    { en: "Waiting", pt: "Espera", fr: "Attente" },
    { en: "Safety", pt: "Segurança", fr: "Sécurité" },
  ],
  signature: { en: "Signature", pt: "Assinatura", fr: "Signature" },
  offline: {
    en: "Offline · saved on the tablet",
    pt: "Offline · salvo no tablet",
    fr: "Hors ligne · enregistré sur la tablette",
  },
  validated: {
    en: "Prototype reviewed and validated before the screen is built",
    pt: "Protótipo revisado e validado antes de construir a tela",
    fr: "Prototype relu et validé avant de réaliser l’écran",
  },
} satisfies Record<string, Localized | Localized[]>;

const REVIEW = [
  {
    label: { en: "Request", pt: "Pedido", fr: "Demande" },
    value: {
      en: "Simple cases, such as a first registration, no longer ask for a reason",
      pt: "Casos simples, como um primeiro registro, não pedem mais motivo",
      fr: "Les cas simples, comme un premier enregistrement, ne demandent plus de motif",
    },
  },
  {
    label: { en: "Change", pt: "Mudança", fr: "Modification" },
    value: {
      en: "The system records its own reason",
      pt: "O sistema registra o próprio motivo",
      fr: "Le système consigne son propre motif",
    },
  },
  {
    label: { en: "Delivery", pt: "Entrega", fr: "Livraison" },
    value: {
      en: "A small delivery, tested on its own",
      pt: "Uma entrega pequena, testada sozinha",
      fr: "Une petite livraison, testée séparément",
    },
    mark: "passed",
  },
  {
    label: { en: "Status", pt: "Situação", fr: "État" },
    value: {
      en: "Final client validation",
      pt: "Validação final com o cliente",
      fr: "Validation finale par le client",
    },
    mark: "running",
  },
] as const satisfies readonly {
  label: Localized;
  value: Localized;
  mark?: "passed" | "running";
}[];

/**
 * The change and its test run, as published in rodbrice/facture-qr: commit
 * d0cc8ea (13 November 2026) replaced the null check in Customer's
 * constructor, and tests/FactureQr.Core.Tests/InvoiceTests.cs gained the test
 * named below. The totals are those of the B2 validation record
 * (docs/validation/B2.md, "Commands and results (13 November 2026)",
 * `dotnet test --configuration Release`); they are a dated snapshot.
 */
export const BUILD = {
  file: "src/FactureQr.Core/Invoicing/Customer.cs",
  context: "public Customer(StructuredAddress address)",
  removed: "ArgumentNullException.ThrowIfNull(address);",
  added: "InvoicePdf.EnsurePrintable(address);",
  command: "$ dotnet test",
  test: "A_customer_address_with_a_character_the_PDF_cannot_print_is_refused_naming_the_field",
  results: [
    { suite: "FactureQr.Core.Tests", passed: 170 },
    { suite: "FactureQr.Persistence.Tests", passed: 19 },
    { suite: "FactureQr.Api.Tests", passed: 32 },
  ],
} as const;

/** The four windows in one locale, in the order of the steps. */
export function approachWindows(locale: Locale) {
  const pick = (text: Localized) => text[locale];
  return {
    understand: {
      tab: "decisions.md",
      source: pick(FIELD_OPERATIONS),
      today: pick(UNDERSTAND.today),
      todayLine: pick(UNDERSTAND.todayLine),
      decisions: pick(UNDERSTAND.decisions),
      decisionLines: UNDERSTAND.decisionLines.map(pick),
    },
    prototype: {
      tab: "prototype · tablet",
      source: pick(FIELD_OPERATIONS),
      fields: PROTOTYPE.fields.map(pick),
      signature: pick(PROTOTYPE.signature),
      offline: pick(PROTOTYPE.offline),
      validated: pick(PROTOTYPE.validated),
    },
    build: {
      tab: "Customer.cs · diff + test",
      source: pick(PUBLIC_REPOSITORY),
      ...BUILD,
    },
    review: {
      tab: "review",
      source: pick(FIELD_OPERATIONS),
      rows: REVIEW.map(({ label, value, ...rest }) => ({
        label: pick(label),
        value: pick(value),
        mark: "mark" in rest ? rest.mark : undefined,
      })),
    },
  };
}

export type ApproachWindows = ReturnType<typeof approachWindows>;
