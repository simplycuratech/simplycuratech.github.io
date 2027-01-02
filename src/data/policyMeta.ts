export type PolicyId =
  | 'privacy-policy'
  | 'shipping-policy'
  | 'cancellation-policy'
  | 'return-policy'
  | 'refund-policy'
  | 'payment-policy'
  | 'warranty-policy'
  | 'disclosure-policy'
  | 'health-disclaimer'
  | 'grievance-policy';

export interface PolicyMeta {
  id: PolicyId;
  title: string;
  shortTitle: string;
  summary: string;
}

export const POLICY_META: readonly PolicyMeta[] = [
  {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    shortTitle: 'Privacy Policy',
    summary: 'How SimplyCura Private Limited collects, uses, safeguards, and shares your data.',
  },
  {
    id: 'shipping-policy',
    title: 'Shipping & Delivery Policy',
    shortTitle: 'Shipping & Delivery',
    summary: 'Orders across India processed in 1–3 business days with shipment tracking.',
  },
  {
    id: 'cancellation-policy',
    title: 'Cancellation Policy',
    shortTitle: 'Cancellation',
    summary: 'How to cancel an order before dispatch and how cancelled order refunds work.',
  },
  {
    id: 'return-policy',
    title: 'Return & Replacement Policy',
    shortTitle: 'Return & Replacement',
    summary: 'Eligibility for damaged, defective, or incorrect items and product return rules.',
  },
  {
    id: 'refund-policy',
    title: 'Refund Policy',
    shortTitle: 'Refund Policy',
    summary: 'Approved refunds are initiated within 5–7 business days to the original payment method.',
  },
  {
    id: 'payment-policy',
    title: 'Payment Policy',
    shortTitle: 'Payment Policy',
    summary: 'Accepted payment methods, payment security, failed transactions, and duplicate charges.',
  },
  {
    id: 'warranty-policy',
    title: 'Warranty Policy',
    shortTitle: 'Warranty Policy',
    summary: 'Coverage for manufacturing defects, exclusions, and how to submit a warranty claim.',
  },
  {
    id: 'disclosure-policy',
    title: 'Product Information & Disclosure Policy',
    shortTitle: 'Product Disclosure',
    summary: 'How specifications, pricing, images, and regulatory disclosures are presented.',
  },
  {
    id: 'health-disclaimer',
    title: 'Health & Product Disclaimer',
    shortTitle: 'Health Disclaimer',
    summary: 'General wellness scope, safe usage guidance, and non-medical disclaimer.',
  },
  {
    id: 'grievance-policy',
    title: 'Grievance Redressal Policy',
    shortTitle: 'Grievance Redressal',
    summary: 'Complaints acknowledged within 48 hours and addressed within one month.',
  },
] as const;

export function isPolicyId(val: string): val is PolicyId {
  return POLICY_META.some((p) => p.id === val);
}

export function getPolicyMetaById(id: PolicyId): PolicyMeta {
  return POLICY_META.find((p) => p.id === id) ?? POLICY_META[0];
}
