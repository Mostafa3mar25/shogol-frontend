/** بتحاكي زمن الشبكة في الـ Mock Services. بتختفي لما نربط الـ API الحقيقي */
export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
