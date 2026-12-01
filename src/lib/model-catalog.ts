/**
 * Curated catalog of first-party OpenAI and Anthropic models.
 *
 * The app already supports Azure OpenAI and Google Gemini. This adds the two
 * providers you can hit directly with nothing but an API key.
 *
 * Only models whose provider key is present in the environment are offered in
 * the UI — no dead entries in the picker for a provider you haven't configured.
 *
 * OVERRIDING THE LIST: model line-ups move faster than this file will. Set
 * `OPENAI_MODELS` / `ANTHROPIC_MODELS` (comma-separated ids) to replace the
 * defaults below wholesale, or `AI_EXTRA_OPENAI_MODELS` /
 * `AI_EXTRA_ANTHROPIC_MODELS` to append to them.
 */

export type CatalogProvider = 'openai' | 'anthropic' | 'nvidia';

/** Shown as a pill in the model picker so the tradeoff is visible at a glance. */
export type ModelTag = 'flagship' | 'balanced' | 'cheap' | 'fast' | 'reasoning' | 'legacy';

export interface CatalogModel {
  id: string;
  provider: CatalogProvider;
  label: string;
  tags: ModelTag[];
  /** USD per million input / output tokens, for the picker's cost hint. */
  inputPerMTok?: number;
  /** USD per million cache-read input tokens; 10% of input when absent. */
  cachedInputPerMTok?: number;
  outputPerMTok?: number;
  contextWindow?: number;
  notes?: string;
}

/**
 * Anthropic — ids, pricing and context windows per the Claude platform docs.
 * These are exact strings with no date suffix; do not append one.
 */
export const ANTHROPIC_CATALOG: CatalogModel[] = [
  {
    id: 'claude-opus-5',
    provider: 'anthropic',
    label: 'Claude Opus 5',
    tags: ['flagship', 'reasoning'],
    inputPerMTok: 5, outputPerMTok: 25, contextWindow: 1_000_000,
    notes: 'Best for deep analysis and long financial reports.',
  },
  {
    id: 'claude-sonnet-5',
    provider: 'anthropic',
    label: 'Claude Sonnet 5',
    tags: ['balanced'],
    inputPerMTok: 3, outputPerMTok: 15, contextWindow: 1_000_000,
    notes: 'Near-Opus quality at Sonnet cost. Good default.',
  },
  {
    id: 'claude-haiku-4-5',
    provider: 'anthropic',
    label: 'Claude Haiku 4.5',
    tags: ['cheap', 'fast'],
    inputPerMTok: 1, outputPerMTok: 5, contextWindow: 200_000,
    notes: 'Cheapest and fastest — ideal for transaction parsing.',
  },
  {
    id: 'claude-opus-4-8',
    provider: 'anthropic',
    label: 'Claude Opus 4.8',
    tags: ['reasoning'],
    inputPerMTok: 5, outputPerMTok: 25, contextWindow: 1_000_000,
    notes: 'Previous-generation Opus.',
  },
  {
    id: 'claude-fable-5',
    provider: 'anthropic',
    label: 'Claude Fable 5',
    tags: ['flagship', 'reasoning'],
    inputPerMTok: 10, outputPerMTok: 50, contextWindow: 1_000_000,
    notes: 'Most capable, highest cost. Requires 30-day data retention.',
  },
];

/**
 * OpenAI — direct API (not Azure).
 *
 * Model line-ups here change often; treat this as a starting point and use
 * `OPENAI_MODELS` to pin exactly what your account can serve. An id your key
 * can't access simply fails at call time with OpenAI's own 404.
 */
export const OPENAI_CATALOG: CatalogModel[] = [
  // --- GPT-6.x (Oct–Nov 2026) ----------------------------------------------
  // Ids confirmed against GET /v1/models on 2026-11-20. Prices: Standard tier,
  // short context (<=272K input), from developers.openai.com/api/docs/pricing on 2026-11-24.
  { id: 'gpt-6.2-astra', provider: 'openai', label: 'GPT-6.2 Astra', tags: ['flagship', 'reasoning'], inputPerMTok: 8, cachedInputPerMTok: 0.4, outputPerMTok: 40, notes: 'Newest flagship (Nov 2026).' },
  { id: 'gpt-6.2-sol', provider: 'openai', label: 'GPT-6.2 Sol', tags: ['balanced'], inputPerMTok: 2, cachedInputPerMTok: 0.1, outputPerMTok: 10, notes: 'Newest general-purpose tier (Nov 2026).' },
  { id: 'gpt-6.1-sol', provider: 'openai', label: 'GPT-6.1 Sol', tags: ['balanced'], inputPerMTok: 2, cachedInputPerMTok: 0.1, outputPerMTok: 10 },
  { id: 'gpt-6.1-terra', provider: 'openai', label: 'GPT-6.1 Terra', tags: ['fast'], inputPerMTok: 1, cachedInputPerMTok: 0.05, outputPerMTok: 5, notes: 'Fast mid tier.' },
  { id: 'gpt-6-astra', provider: 'openai', label: 'GPT-6 Astra', tags: ['reasoning'], inputPerMTok: 10, cachedInputPerMTok: 1, outputPerMTok: 50 },
  { id: 'gpt-6-sol', provider: 'openai', label: 'GPT-6 Sol', tags: ['balanced'], inputPerMTok: 2, cachedInputPerMTok: 0.2, outputPerMTok: 10 },
  { id: 'gpt-6-luna', provider: 'openai', label: 'GPT-6 Luna', tags: ['cheap', 'fast'], inputPerMTok: 0.1, cachedInputPerMTok: 0.01, outputPerMTok: 0.5, notes: 'Cheapest GPT-6 tier.' },

  // --- GPT-5.6 (GA 2026-07-09) ---------------------------------------------
  // Three named tiers rather than the mini/nano suffix scheme. Prices are the
  // short-context rates; long-context input bills at roughly double.
  {
    id: 'gpt-5.6-sol',
    provider: 'openai',
    label: 'GPT-5.6 Sol',
    tags: ['flagship', 'reasoning'],
    inputPerMTok: 5, outputPerMTok: 30, contextWindow: 1_050_000,
    notes: 'Current flagship. Best for deep analysis and long reports.',
  },
  {
    id: 'gpt-5.6-terra',
    provider: 'openai',
    label: 'GPT-5.6 Terra',
    tags: ['balanced'],
    inputPerMTok: 2, outputPerMTok: 12, contextWindow: 1_050_000,
    notes: 'Balanced tier. Good default for most flows.',
  },
  {
    id: 'gpt-5.6-luna',
    provider: 'openai',
    label: 'GPT-5.6 Luna',
    tags: ['cheap', 'fast'],
    inputPerMTok: 0.2, outputPerMTok: 1.2, contextWindow: 1_050_000,
    notes: 'Cheapest and fastest — ideal for transaction and receipt parsing.',
  },

  // --- GPT-5.5 -------------------------------------------------------------
  // No longer on OpenAI's published pricing page, but still served.
  {
    id: 'gpt-5.5-pro',
    provider: 'openai',
    label: 'GPT-5.5 Pro',
    tags: ['reasoning'],
    inputPerMTok: 30, outputPerMTok: 180, contextWindow: 272_000,
    notes: 'Very high cost. Only for the hardest one-off analysis.',
  },
  {
    id: 'gpt-5.5',
    provider: 'openai',
    label: 'GPT-5.5',
    tags: ['legacy'],
    inputPerMTok: 5, outputPerMTok: 30, contextWindow: 272_000,
    notes: 'Previous generation; superseded by GPT-5.6 Sol at the same price.',
  },

  // --- GPT-5.4 -------------------------------------------------------------
  {
    id: 'gpt-5.4-pro',
    provider: 'openai',
    label: 'GPT-5.4 Pro',
    tags: ['reasoning'],
    inputPerMTok: 30, outputPerMTok: 180,
    notes: 'Highest-capability 5.4 tier. Slow and expensive.',
  },
  {
    id: 'gpt-5.4',
    provider: 'openai',
    label: 'GPT-5.4',
    tags: ['legacy'],
    inputPerMTok: 2.5, outputPerMTok: 15,
    notes: 'Previous-generation general-purpose model.',
  },
  {
    id: 'gpt-5.4-mini',
    provider: 'openai',
    label: 'GPT-5.4 mini',
    tags: ['fast'],
    inputPerMTok: 0.75, outputPerMTok: 4.5,
    notes: 'Cheaper, faster sibling of GPT-5.4.',
  },
  {
    id: 'gpt-5.4-nano',
    provider: 'openai',
    label: 'GPT-5.4 nano',
    tags: ['cheap', 'fast'],
    inputPerMTok: 0.2, outputPerMTok: 1.25,
    notes: 'Cheap parsing tier from the 5.4 generation.',
  },
  {
    id: 'o4-mini',
    provider: 'openai',
    label: 'o4-mini',
    tags: ['reasoning', 'cheap'],
    inputPerMTok: 1.1, outputPerMTok: 4.4,
    notes: 'Reasoning-optimised, cost-efficient.',
  },
];

/**
 * NVIDIA build.nvidia.com — free OpenAI-compatible endpoint (NVIDIA_API_KEY).
 * Free tier: roughly 40 requests/min per account, evaluation use only, no SLA.
 * Ids from GET /v1/models on 2026-12-01; context set to 1M for every model
 * (some actually serve less by default, e.g. Nemotron 3 Ultra defaults to 256K).
 */
const nvidia = (id: string, label: string, tags: ModelTag[], notes: string): CatalogModel => ({
  id, provider: 'nvidia', label, tags, inputPerMTok: 0, outputPerMTok: 0, contextWindow: 1_000_000, notes,
});
export const NVIDIA_CATALOG: CatalogModel[] = [
  nvidia('moonshotai/kimi-k3.1-pro', 'Kimi K3.1 Pro', ['flagship', 'reasoning'], 'Strongest model here, but was timing out on NVIDIA as of 1 Dec 2026.'),
  nvidia('mistralai/mistral-large-4-1t-a52b', 'Mistral Large 4', ['flagship'], 'Best model that works; speed varies (3s to over a minute).'),
  nvidia('nvidia/nemotron-3-ultra-550b-a55b', 'Nemotron 3 Ultra', ['reasoning'], 'NVIDIA’s largest model; good with long inputs.'),
  nvidia('stepfun-ai/step-5-preview', 'Step 5 (preview)', ['balanced'], 'Solid all-rounder.'),
  nvidia('minimaxai/minimax-m3.1-flash', 'MiniMax M3.1 Flash', ['fast'], 'Quick replies.'),
  nvidia('z-ai/glm-5.3-flash', 'GLM 5.3 Flash', ['fast'], 'Was not responding on NVIDIA as of 1 Dec 2026.'),
  nvidia('nvidia/nemotron-3.5-super-vl-120b-a12b', 'Nemotron 3.5 Super VL', ['balanced'], 'Fast, and can read receipt images.'),
  nvidia('nvidia/nemotron-3.5-lightning-30b-a3b', 'Nemotron 3.5 Lightning', ['reasoning', 'fast'], 'Thinks before answering.'),
  nvidia('nvidia/nemotron-3-nano-omni-30b-a3b-reasoning', 'Nemotron 3 Nano Omni', ['reasoning', 'cheap'], 'Small reasoning model.'),
  nvidia('poolside/laguna-xs-2.1', 'Laguna XS 2.1', ['fast', 'cheap'], 'Fastest of these; light tasks.'),
];

/**
 * The app's default model (every task, SMS and split voice, and the picker's first choice):
 * GPT-6 Luna on the Azure deployment, billed to Azure credits. Safe to import on the client.
 */
export const DEFAULT_MODEL = 'azure-openai::gpt-6-luna';
/** Used when the Azure Luna deployment isn't registered: free on NVIDIA, tool-capable, reads images. */
export const FALLBACK_DEFAULT_MODEL = 'nvidia::nvidia/nemotron-3.5-super-vl-120b-a12b';

/**
 * Picker details for known Azure deployments (ids in AI_MODELS). Checked live 2026-12-01:
 * context 1.05M (published), output capped at 128K by the deployment; the deployments'
 * per-minute token limits (Luna 100K, Terra 150K) cap a single request lower in practice.
 */
export const AZURE_DEPLOYMENT_INFO: Record<string, Pick<CatalogModel, 'label' | 'tags' | 'contextWindow' | 'inputPerMTok' | 'outputPerMTok' | 'notes'>> = {
  'gpt-6-luna': { label: 'GPT-6 Luna (Azure)', tags: ['cheap', 'fast'], contextWindow: 1_050_000, inputPerMTok: 0.1, outputPerMTok: 0.5, notes: 'The app default — billed to Azure credits.' },
  'gpt-6.1-terra': { label: 'GPT-6.1 Terra (Azure)', tags: ['balanced'], contextWindow: 1_050_000, inputPerMTok: 1, outputPerMTok: 5, notes: 'Stronger mid tier — billed to Azure credits.' },
};

export const TAG_LABELS: Record<ModelTag, string> = {
  flagship: 'Most capable',
  balanced: 'Balanced',
  cheap: 'Cheapest',
  fast: 'Fastest',
  reasoning: 'Reasoning',
  legacy: 'Older',
};

function parseIds(raw: string | undefined): string[] {
  return (raw ?? '').split(',').map(s => s.trim()).filter(Boolean);
}

/**
 * Resolve the catalog for a provider, honouring the env overrides.
 * Ids not in the curated list still work — they're returned with the id as the
 * label so a brand-new model can be used the day it ships, no code change.
 */
export function resolveCatalog(provider: CatalogProvider): CatalogModel[] {
  const base = { anthropic: ANTHROPIC_CATALOG, openai: OPENAI_CATALOG, nvidia: NVIDIA_CATALOG }[provider];
  const overrideEnv = { anthropic: process.env.ANTHROPIC_MODELS, openai: process.env.OPENAI_MODELS, nvidia: process.env.NVIDIA_MODELS }[provider];
  const extraEnv = { anthropic: process.env.AI_EXTRA_ANTHROPIC_MODELS, openai: process.env.AI_EXTRA_OPENAI_MODELS, nvidia: process.env.AI_EXTRA_NVIDIA_MODELS }[provider];

  const known = new Map(base.map(m => [m.id, m]));
  const toModel = (id: string): CatalogModel =>
    known.get(id) ?? { id, provider, label: id, tags: [] };

  const override = parseIds(overrideEnv);
  const list = override.length > 0 ? override.map(toModel) : [...base];

  for (const id of parseIds(extraEnv)) {
    if (!list.some(m => m.id === id)) list.push(toModel(id));
  }
  return list;
}

/** True when the provider has a usable API key configured. */
export function isProviderConfigured(provider: CatalogProvider): boolean {
  const key = providerApiKey(provider);
  return Boolean(key && key.trim());
}

/** The env key each catalog provider authenticates with. */
export function providerApiKey(provider: CatalogProvider): string | undefined {
  return { anthropic: process.env.ANTHROPIC_API_KEY, openai: process.env.OPENAI_API_KEY, nvidia: process.env.NVIDIA_API_KEY }[provider];
}
