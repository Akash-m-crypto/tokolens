export const pricingVersion = '2026-12-15-baseline-1';
export const models = [{
  id: 'gemini-4-carbon', provider: 'Google', name: 'Gemini 4 Carbon',
  inputPerMillion: 4, outputPerMillion: 20,
  source: 'https://aistudio.google.com/docs/pricing#gemini-4-carbon',
  checked: '2026-12-15',
}] as const;
export function getModel(id: string) {
  const model = models.find(model => model.id === id);
  if (!model) throw new Error('Unsupported model. Choose a listed model.');
  return model;
}
