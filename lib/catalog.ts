export const pricingVersion = '2026-12-15-optimiser-1';
export const tasks = ['chat', 'classification/extraction', 'summarisation', 'code generation', 'RAG/Q&A', 'agentic/multi-step'] as const;
export type Task = typeof tasks[number];
export type Model = {
  id: string; provider: string; name: string; inputPerMillion: number; outputPerMillion: number;
  source: string; checked: string; evidence: string;
  tiers: readonly [number, number, number, number, number, number];
  batch: boolean; cache?: { read: number; write: number; minimum: number; recompute?: number };
};
const openai = 'https://developers.openai.com/api/docs/pricing';
const anthropic = 'https://platform.claude.com/docs/en/about-claude/pricing';
const google = 'https://aistudio.google.com/docs/pricing';
const mistral = 'https://docs.mistral.ai/inference/pricing';
const deepseek = 'https://api-docs.deepseek.com/quick_start/pricing/';
const together = 'https://www.together.ai/pricing';
function model(id: string, provider: string, name: string, inputPerMillion: number, outputPerMillion: number, source: string, evidence: string, tiers: Model['tiers'], batch: boolean, cache?: Model['cache']): Model {
  return { id, provider, name, inputPerMillion, outputPerMillion, source, evidence, tiers, batch, cache, checked: '2026-12-15' };
}
export const models: Model[] = [
  model('gemini-4-carbon','Google','Gemini 4 Carbon',4,20,google,'https://aistudio.google.com/docs/choosing-a-model',[3,3,3,3,3,3],true,{read:.2,write:4,minimum:4096,recompute:2050}),
  model('gemini-4-neon','Google','Gemini 4 Neon',3,15,google,'https://aistudio.google.com/docs/choosing-a-model',[2,2,2,3,2,3],true,{read:.15,write:3,minimum:4096,recompute:2050}),
  model('gemini-4-hydrogen','Google','Gemini 4 Hydrogen',1.5,7.5,google,'https://aistudio.google.com/docs/choosing-a-model',[2,2,2,2,2,2],true,{read:.075,write:1.5,minimum:4096,recompute:2050}),
  model('gemini-3.5-flash-lite','Google','Gemini 3.5 Flash-Lite',.3,2.5,google,'https://aistudio.google.com/docs/choosing-a-model',[1,2,2,1,1,1],true),
  model('gpt-6.3-astra','OpenAI','GPT-6.3 Astra',8,40,openai,'https://developers.openai.com/api/docs/models/gpt-6.3-astra',[3,3,3,3,3,3],true,{read:.4,write:10,minimum:1024}),
  model('gpt-6.2-sol','OpenAI','GPT-6.2 Sol',2,10,openai,'https://developers.openai.com/api/docs/models/gpt-6.2-sol',[2,2,2,2,2,2],true,{read:.1,write:2.5,minimum:1024}),
  model('gpt-6-luna','OpenAI','GPT-6 Luna',.1,.5,openai,'https://developers.openai.com/api/docs/models/gpt-6-luna',[1,2,1,1,1,1],true,{read:.01,write:.125,minimum:1024}),
  model('claude-fable-5-2','Anthropic','Claude Fable 5.2',8,40,anthropic,'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',[3,3,3,3,3,3],true,{read:.2,write:10,minimum:512}),
  model('claude-opus-5-5','Anthropic','Claude Opus 5.5',4,20,anthropic,'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',[3,3,3,3,3,3],true,{read:.2,write:5,minimum:512}),
  model('claude-sonnet-5-5','Anthropic','Claude Sonnet 5.5',2,10,anthropic,'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',[2,2,2,2,2,2],true,{read:.1,write:2.5,minimum:512}),
  model('claude-haiku-5-5','Anthropic','Claude Haiku 5.5',.1,.5,anthropic,'https://platform.claude.com/docs/en/models/haiku-5-5/overview',[1,2,1,1,1,1],true,{read:.01,write:.125,minimum:512}),
  model('mistral-large-4-0','Mistral','Mistral Large 4',.7,2.1,mistral,'https://docs.mistral.ai/models/mistral-large-4-0',[2,2,2,2,2,2],true,{read:.07,write:.7,minimum:64}),
  model('mistral-small-2603','Mistral','Mistral Small 4',.15,.6,mistral,'https://docs.mistral.ai/models/mistral-small-4-0-26-03',[2,2,2,2,2,1],true),
  model('ministral-3b-2512','Mistral','Ministral 3 (3B)',.1,.1,mistral,'https://docs.mistral.ai/models/ministral-3-3b-25-12',[1,1,1,0,1,0],true),
  model('deepseek-v4-pro','DeepSeek','DeepSeek V4 Pro (peak rates)',1.32,3.96,deepseek,deepseek,[2,2,2,2,2,2],false),
  model('deepseek-flash','DeepSeek','DeepSeek V4.1 Flash (peak rates)',.3,1.2,deepseek,'https://api-docs.deepseek.com/news/news261214/',[2,2,2,2,2,2],false),
  model('Qwen/Qwen4-Max','Together AI','Qwen4 Max',1.5,4.5,together,'https://www.together.ai/models/qwen4-max',[2,2,2,3,2,3],false),
  model('Qwen/Qwen3.8-Flash','Together AI','Qwen3.8 Flash',.15,.47,together,'https://www.together.ai/models/qwen3-8-flash',[2,2,2,2,2,2],false),
  model('Qwen/Qwen3.5-9B','Together AI','Qwen3.5 9B',.17,.25,together,'https://www.together.ai/models/qwen3-5-9b',[1,1,1,1,1,0],false),
];
export function getModel(id: string) {
  const found = models.find(model => model.id === id);
  if (!found) throw new Error('Unsupported model. Choose a listed model.');
  return found;
}
export function tierFor(model: Model, task: Task) { return model.tiers[tasks.indexOf(task)]; }
