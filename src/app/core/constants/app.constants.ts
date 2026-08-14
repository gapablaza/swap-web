import { TrustCategory, TrustCategoryMetadata } from "../models";

export const DEFAULT_USER_PROFILE_IMG = '/assets/img/profile_user.png';
export const DEFAULT_COLLECTION_IMG = '/assets/img/profile_collection.jpeg';
export const DEFAULT_ITEM_IMG = '/assets/img/icon_item.png';

export const TRUST_SCORE_THRESHOLDS = {
  recommended: 55,
  featured: 70,
} as const;

export const TRUST_CATEGORY_METADATA: Record<
  Exclude<TrustCategory, 'none'>,
  TrustCategoryMetadata
> = {
  recommended: {
    label: 'Usuario recomendado',
    icon: 'verified',
    cssClass: 'trust-badge--recommended'
  },
  featured: {
    label: 'Usuario destacado',
    icon: 'verified',
    cssClass: 'trust-badge--featured'
  }
};
