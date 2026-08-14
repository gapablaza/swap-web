import { Injectable } from '@angular/core';

import { TRUST_SCORE_THRESHOLDS } from '../constants';
import { TrustCategory } from '../models';

@Injectable()
export class TrustScoreService {

  getCategory(score: number | null | undefined): TrustCategory {
    if (score == null) {
      return 'none';
    }

    if (score >= TRUST_SCORE_THRESHOLDS.featured) {
      return 'featured';
    }

    if (score >= TRUST_SCORE_THRESHOLDS.recommended) {
      return 'recommended';
    }

    return 'none';
  }
}
