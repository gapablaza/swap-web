export interface TrustCategoryMetadata {
  label: string;
  icon: string;
  cssClass: string;
}

export type TrustCategory =
  | 'none'
  | 'recommended'
  | 'featured';
