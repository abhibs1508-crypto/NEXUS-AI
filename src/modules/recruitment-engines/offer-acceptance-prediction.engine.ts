/**
 * NEXUS AI - Offer Acceptance Prediction Engine
 * Machine-Guided Offer Closing Probability, Candidate Sentiment & Competing Offer Risk
 */

export interface OfferPredictionInput {
  compaRatio: number; // e.g. 1.0 = at midpoint, 1.15 = 15% above
  candidateSource: string; // REFERRAL, CAREER_PORTAL, AGENCY, DIRECT_SOURCING, etc.
  pipelineDays: number; // Total days from applied to offer
  interviewConsensusScore: number; // 0 - 100
  candidateSentimentScore?: number; // 0 - 100 (e.g. from interview feedback / comms)
  hasCompetingOffers?: boolean;
  salaryHikePercentage?: number; // % increase over candidate's current salary
}

export interface OfferPredictionResult {
  acceptanceProbability: number; // 0 - 100%
  probabilityGrade: 'VERY_HIGH' | 'HIGH' | 'MODERATE' | 'LOW';
  confidenceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  riskFactors: string[];
  recommendedClosingActions: string[];
}

export class OfferAcceptancePredictionEngine {
  public static predictAcceptance(input: OfferPredictionInput): OfferPredictionResult {
    let probability = 60; // Base probability baseline
    const riskFactors: string[] = [];
    const recommendedClosingActions: string[] = [];

    // 1. Compensation factor (compa-ratio & hike)
    if (input.compaRatio >= 1.15) {
      probability += 15;
    } else if (input.compaRatio >= 1.0) {
      probability += 10;
    } else if (input.compaRatio < 0.9) {
      probability -= 15;
      riskFactors.push('Compensation is below salary band midpoint (compa-ratio < 0.90)');
      recommendedClosingActions.push('Consider offering a sign-on bonus or performance milestone bonus.');
    }

    if (input.salaryHikePercentage !== undefined) {
      if (input.salaryHikePercentage >= 25) {
        probability += 10;
      } else if (input.salaryHikePercentage < 10) {
        probability -= 10;
        riskFactors.push(`Modest salary increment (${input.salaryHikePercentage}%) over current compensation.`);
      }
    }

    // 2. Candidate Source factor
    const sourceUpper = (input.candidateSource || '').toUpperCase();
    if (sourceUpper === 'REFERRAL') {
      probability += 12;
    } else if (sourceUpper === 'INTERNAL') {
      probability += 15;
    } else if (sourceUpper === 'AGENCY') {
      probability -= 5;
    }

    // 3. Pipeline Velocity factor (Process Fatigue)
    if (input.pipelineDays <= 21) {
      probability += 8;
    } else if (input.pipelineDays > 45) {
      probability -= 15;
      riskFactors.push(`Extended hiring cycle (${input.pipelineDays} days) increases counter-offer / drop-off risk.`);
      recommendedClosingActions.push('Schedule an urgent closing call with the Hiring Manager / Department VP.');
    }

    // 4. Interview Mutual Fit
    if (input.interviewConsensusScore >= 80) {
      probability += 8;
    } else if (input.interviewConsensusScore < 60) {
      probability -= 8;
    }

    // 5. Candidate Sentiment
    if (input.candidateSentimentScore !== undefined) {
      if (input.candidateSentimentScore >= 80) {
        probability += 7;
      } else if (input.candidateSentimentScore < 50) {
        probability -= 12;
        riskFactors.push('Candidate showed hesitation or neutral sentiment during interview interactions.');
        recommendedClosingActions.push('Conduct a 1-on-1 peer alignment call to address concerns regarding culture/growth.');
      }
    }

    // 6. Competing Offers
    if (input.hasCompetingOffers) {
      probability -= 20;
      riskFactors.push('Candidate has confirmed active competing offers.');
      recommendedClosingActions.push('Expedite offer turnaround and present high-impact equity/growth trajectory.');
    }

    // Clamp between 5% and 98%
    const acceptanceProbability = Math.max(5, Math.min(98, Math.round(probability)));

    let probabilityGrade: 'VERY_HIGH' | 'HIGH' | 'MODERATE' | 'LOW';
    if (acceptanceProbability >= 80) probabilityGrade = 'VERY_HIGH';
    else if (acceptanceProbability >= 65) probabilityGrade = 'HIGH';
    else if (acceptanceProbability >= 45) probabilityGrade = 'MODERATE';
    else probabilityGrade = 'LOW';

    let confidenceLevel: 'HIGH' | 'MEDIUM' | 'LOW';
    if (input.candidateSentimentScore !== undefined && input.salaryHikePercentage !== undefined) {
      confidenceLevel = 'HIGH';
    } else if (input.salaryHikePercentage !== undefined) {
      confidenceLevel = 'MEDIUM';
    } else {
      confidenceLevel = 'LOW';
    }

    return {
      acceptanceProbability,
      probabilityGrade,
      confidenceLevel,
      riskFactors,
      recommendedClosingActions,
    };
  }
}
