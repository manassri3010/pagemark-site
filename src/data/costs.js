// Monthly cost per lawyer, Pagemark on a dedicated GPU vs a cloud AI API.
// Prices as of December 2026.

// Pagemark: one NVIDIA L4 on E2E Networks at ₹49/hour + 18% GST (₹57.82/hour),
// running office hours (about 10 hours x 22 working days = 220 hours a month).
// ₹57.82 x 220 ≈ ₹12,700 a month for the whole firm, shared by every lawyer.
export const GPU_MONTHLY_INR = 12700;

// Cloud AI: Claude Sonnet 5 at list price, $2 per million input tokens and
// $10 per million output tokens. A question with its retrieved pages is about
// 4,400 tokens (roughly 4,000 in, 400 out), so about $0.012, or ₹1.06 at ₹88 to the dollar.
export const CLOUD_INR_PER_QUESTION = 1.06;

// Usage assumed for each lawyer.
export const QUESTIONS_PER_DAY = 30;
export const WORKING_DAYS = 22;

// Slider range on the hero chart.
export const LAWYERS_MIN = 2;
export const LAWYERS_MAX = 80;
export const LAWYERS_START = 25;

export const cloudPerLawyer = QUESTIONS_PER_DAY * WORKING_DAYS * CLOUD_INR_PER_QUESTION;
export const pagemarkPerLawyer = (lawyers) => GPU_MONTHLY_INR / lawyers;

export const formatINR = (v) => '₹' + Math.round(v).toLocaleString('en-IN');
