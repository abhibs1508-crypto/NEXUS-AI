import {
  AssessmentScoringEngine,
  InterviewConsensusEngine,
  CompensationGuardEngine,
  OfferApprovalEngine,
  RecruitmentForecastEngine,
  SuccessionReadinessEngine,
  CandidateMatchEngine,
  TimeToFillEngine,
  OfferAcceptancePredictionEngine,
} from '../../src/modules/recruitment-engines';

describe('Sprint 7: Recruitment & Talent Acquisition Suite - 10 Business Engines', () => {
  // =========================================================================
  // 1. ASSESSMENT SCORING ENGINE
  // =========================================================================
  describe('1. Assessment Scoring Engine', () => {
    it('should accurately grade MCQ tests with passing score verification', () => {
      const grading = AssessmentScoringEngine.gradeAssessment({
        durationMinutes: 60,
        timeSpentSeconds: 1800,
        passingScore: 70,
        submissions: [
          {
            questionId: 'q1',
            questionType: 'SINGLE_CHOICE',
            maxPoints: 10,
            candidateAnswer: 'A',
            correctAnswer: 'A',
          },
          {
            questionId: 'q2',
            questionType: 'SINGLE_CHOICE',
            maxPoints: 10,
            candidateAnswer: 'B',
            correctAnswer: 'C',
          },
          {
            questionId: 'q3',
            questionType: 'SINGLE_CHOICE',
            maxPoints: 10,
            candidateAnswer: 'TRUE',
            correctAnswer: 'TRUE',
          },
        ],
      });

      expect(grading.totalQuestions).toBe(3);
      expect(grading.correctAnswers).toBe(2);
      expect(grading.scoreEarned).toBe(20);
      expect(grading.maxScore).toBe(30);
      expect(grading.percentage).toBeCloseTo(66.67, 1);
      expect(grading.passed).toBe(false);
    });

    it('should grade coding tests with automated test pass ratio', () => {
      const grading = AssessmentScoringEngine.gradeAssessment({
        durationMinutes: 90,
        timeSpentSeconds: 3600,
        passingScore: 75,
        submissions: [
          {
            questionId: 'code-1',
            questionType: 'CODING_CHALLENGE',
            maxPoints: 50,
            candidateAnswer: 'function solve() { return 42; }',
            codingResult: {
              testsPassed: 8,
              totalTests: 10,
              executionTimeMs: 120,
              memoryKb: 2048,
            },
          },
          {
            questionId: 'code-2',
            questionType: 'CODING_CHALLENGE',
            maxPoints: 50,
            candidateAnswer: 'function search() { return true; }',
            codingResult: {
              testsPassed: 10,
              totalTests: 10,
              executionTimeMs: 80,
            },
          },
        ],
      });

      expect(grading.scoreEarned).toBe(40 + 50); // 80% of 50 + 100% of 50
      expect(grading.maxScore).toBe(100);
      expect(grading.percentage).toBe(90);
      expect(grading.passed).toBe(true);
    });

    it('should handle descriptive and language assessment scoring defaults', () => {
      const grading = AssessmentScoringEngine.gradeAssessment({
        durationMinutes: 45,
        timeSpentSeconds: 1200,
        passingScore: 50,
        submissions: [
          {
            questionId: 'b-1',
            questionType: 'TEXT_ESSAY',
            maxPoints: 20,
            candidateAnswer: 'A detailed response regarding collaboration and resolving conflict.',
            manualScore: 20,
          },
        ],
      });

      expect(grading.maxScore).toBe(20);
      expect(grading.scoreEarned).toBe(20);
      expect(grading.passed).toBe(true);
    });
  });

  // =========================================================================
  // 2. INTERVIEW CONSENSUS ENGINE
  // =========================================================================
  describe('2. Interview Consensus Engine', () => {
    it('should calculate consensus with unanimous hire recommendation', () => {
      const consensus = InterviewConsensusEngine.evaluateConsensus([
        {
          panelMemberId: 'p1',
          panelMemberName: 'Alice Staff',
          isLead: false,
          recommendation: 'STRONG_HIRE',
          technicalRating: 5,
          communicationRating: 5,
          problemSolvingRating: 5,
          cultureFitRating: 5,
          overallRating: 5,
        },
        {
          panelMemberId: 'p2',
          panelMemberName: 'Bob Lead',
          isLead: true,
          recommendation: 'HIRE',
          technicalRating: 4,
          communicationRating: 4,
          problemSolvingRating: 4,
          cultureFitRating: 4,
          overallRating: 4,
        },
      ]);

      expect(consensus.hiringDecision).toBe('RECOMMEND');
      expect(consensus.hasDissent).toBe(false);
      expect(consensus.averageOverallRating).toBeCloseTo(4.4, 1);
      expect(consensus.consensusIndex).toBeGreaterThan(0.7);
    });

    it('should detect dissent when interviewers disagree significantly', () => {
      const consensus = InterviewConsensusEngine.evaluateConsensus([
        {
          panelMemberId: 'p1',
          isLead: false,
          recommendation: 'STRONG_HIRE',
          technicalRating: 5,
          communicationRating: 5,
          problemSolvingRating: 5,
          cultureFitRating: 5,
          overallRating: 5,
        },
        {
          panelMemberId: 'p2',
          isLead: false,
          recommendation: 'HIRE',
          technicalRating: 4,
          communicationRating: 4,
          problemSolvingRating: 4,
          cultureFitRating: 4,
          overallRating: 4,
        },
        {
          panelMemberId: 'lead-1',
          isLead: true,
          recommendation: 'STRONG_NO_HIRE',
          technicalRating: 1,
          communicationRating: 1,
          problemSolvingRating: 1,
          cultureFitRating: 1,
          overallRating: 1,
          comments: 'Failed system design fundamentals',
        },
      ]);

      expect(consensus.hasDissent).toBe(true);
      expect(consensus.hiringDecision).not.toBe('STRONG_RECOMMEND');
    });
  });

  // =========================================================================
  // 3. COMPENSATION GUARD ENGINE
  // =========================================================================
  describe('3. Compensation Guard Engine', () => {
    it('should evaluate within-band compensation as compliant', () => {
      const evalResult = CompensationGuardEngine.evaluatePackage({
        baseSalary: 120000,
        variableBonus: 20000,
        signingBonus: 10000,
        requisitionMinSalary: 100000,
        requisitionMaxSalary: 150000,
        currency: 'USD',
      });

      expect(evalResult.status).toBe('WITHIN_BAND');
      expect(evalResult.isCompliant).toBe(true);
      expect(evalResult.requiresExecutiveApproval).toBe(false);
    });

    it('should trigger approval escalation when exceeding budget cap', () => {
      const evalResult = CompensationGuardEngine.evaluatePackage({
        baseSalary: 200000,
        signingBonus: 25000,
        requisitionMinSalary: 100000,
        requisitionMaxSalary: 150000,
        currency: 'USD',
      });

      expect(evalResult.status).toBe('EXCEEDS_BUDGET_CAP');
      expect(evalResult.isCompliant).toBe(false);
      expect(evalResult.requiresExecutiveApproval).toBe(true);
      expect(evalResult.variancePercentage).toBeCloseTo(33.33, 1);
    });
  });

  // =========================================================================
  // 4. OFFER APPROVAL ENGINE
  // =========================================================================
  describe('4. Offer Approval Engine', () => {
    it('should generate standard 2-tier approval workflow for within-budget offers', () => {
      const chain = OfferApprovalEngine.buildApprovalChain({
        baseSalary: 120000,
        totalCompensation: 130000,
        isOverBudget: false,
        variancePercentage: 0,
        hiringManagerId: 'mgr-1',
        departmentHeadId: 'dept-head-1',
      });

      expect(chain.length).toBeGreaterThanOrEqual(1);
      expect(chain[0].approverRole).toBe('HIRING_MANAGER');
    });

    it('should escalate to include VP and FINANCE when over budget', () => {
      const chain = OfferApprovalEngine.buildApprovalChain({
        baseSalary: 190000,
        totalCompensation: 220000,
        isOverBudget: true,
        variancePercentage: 30,
        hiringManagerId: 'mgr-1',
        departmentHeadId: 'dept-1',
        financeDirectorId: 'fin-1',
        vpTalentId: 'vp-1',
      });

      expect(chain.some((c) => c.approverRole === 'FINANCE_DIRECTOR')).toBe(true);
      expect(chain.some((c) => c.approverRole === 'VP_TALENT')).toBe(true);
    });

    it('should evaluate state as fully approved only when all steps are approved', () => {
      const evaluation = OfferApprovalEngine.evaluateApprovalState([
        {
          id: 'app-1',
          approverId: 'u-1',
          approverRole: 'HIRING_MANAGER',
          approvalOrder: 1,
          status: 'APPROVED',
          actionDate: new Date(),
        },
        {
          id: 'app-2',
          approverId: 'u-2',
          approverRole: 'DEPARTMENT_HEAD',
          approvalOrder: 2,
          status: 'APPROVED',
          actionDate: new Date(),
        },
      ]);

      expect(evaluation.isFullyApproved).toBe(true);
      expect(evaluation.isRejected).toBe(false);
      expect(evaluation.finalOfferStatus).toBe('APPROVED');
    });
  });

  // =========================================================================
  // 5. RECRUITMENT FORECAST ENGINE
  // =========================================================================
  describe('5. Recruitment Forecast Engine', () => {
    it('should generate hiring demand and skill gaps across 30, 60, 90, 180 day horizons', () => {
      const forecast = RecruitmentForecastEngine.generateForecast({
        horizonDays: 90,
        totalCurrentEmployees: 120,
        historicalTurnoverRate: 0.1,
        departments: [
          {
            departmentId: 'eng-dept',
            departmentName: 'Engineering',
            currentHeadcount: 50,
            projectedDemand: 65,
            openRequisitionsHeadcount: 2,
            inPipelineCandidates: 2,
          },
        ],
        skills: [
          {
            skillName: 'TypeScript',
            currentCount: 15,
            requiredCount: 25,
            gap: 10,
          },
        ],
      });

      expect(forecast.horizonDays).toBe(90);
      expect(forecast.totalProjectedDemand).toBeGreaterThan(0);
      expect(forecast.suggestedRequisitions.length).toBeGreaterThan(0);
      expect(forecast.skillGaps[0].skillName).toBe('TypeScript');
      expect(forecast.skillGaps[0].deficit).toBe(10);
    });
  });

  // =========================================================================
  // 6. SUCCESSION READINESS ENGINE
  // =========================================================================
  describe('6. Succession Readiness Engine', () => {
    it('should evaluate candidate readiness score and readiness tier', () => {
      const evalResult = SuccessionReadinessEngine.evaluateCandidate({
        employeeId: 'emp-1',
        performanceRating: 4.8,
        potentialRating: 4.5,
        tenureMonths: 24,
        skillMatchPercentage: 85,
        leadershipScore: 88,
      });

      expect(evalResult.readinessTier).toBe('READY_NOW');
      expect(evalResult.readinessScore).toBeGreaterThanOrEqual(80);
      expect(evalResult.isViableSuccessor).toBe(true);
    });

    it('should compute high vacancy risk when no successors are ready now', () => {
      const risk = SuccessionReadinessEngine.calculateVacancyRisk({
        roleCriticality: 'CRITICAL',
        incumbentAttritionRisk: 'HIGH',
        successors: [
          {
            employeeId: 'emp-2',
            readinessTier: 'READY_IN_2_YEARS',
            readinessScore: 50,
            competencyCoveragePercentage: 60,
            gapSummary: ['Needs leadership training'],
            isViableSuccessor: true,
          },
        ],
      });

      expect(risk.overallRiskLevel).toBe('CRITICAL');
      expect(risk.readyNowCount).toBe(0);
      expect(risk.riskScore).toBeGreaterThan(70);
    });
  });

  // =========================================================================
  // 7. CANDIDATE MATCH ENGINE
  // =========================================================================
  describe('7. Candidate Match Engine', () => {
    it('should compute weighted composite match score across skills, experience, and title', () => {
      const match = CandidateMatchEngine.calculateMatch({
        candidateSkills: ['TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
        requiredSkills: ['TypeScript', 'Node.js', 'AWS'],
        preferredSkills: ['Docker'],
        candidateExperienceYears: 5,
        requiredExperienceYears: 4,
        candidateTitle: 'Senior Fullstack Engineer',
        jobTitle: 'Senior Software Engineer',
      });

      expect(match.skillMatchPercentage).toBe(67);
      expect(match.experienceScore).toBe(100);
      expect(match.matchedSkills).toContain('typescript');
      expect(match.missingSkills).toContain('aws');
      expect(match.matchScore).toBeGreaterThanOrEqual(70);
      expect(match.matchGrade).toBe('STRONG_MATCH');
    });
  });

  // =========================================================================
  // 8. TIME-TO-FILL ENGINE
  // =========================================================================
  describe('8. Time-To-Fill Engine', () => {
    it('should calculate stage durations and identify pipeline bottlenecks', () => {
      const now = Date.now();
      const velocity = TimeToFillEngine.analyzeVelocity({
        requisitionApprovedAt: new Date(now - 40 * 86400000),
        applicationAppliedAt: new Date(now - 35 * 86400000),
        offerAcceptedAt: new Date(now),
        stages: [
          {
            stage: 'APPLIED',
            enteredAt: new Date(now - 35 * 86400000),
            completedAt: new Date(now - 34 * 86400000),
          },
          {
            stage: 'SCREENING',
            enteredAt: new Date(now - 34 * 86400000),
            completedAt: new Date(now - 30 * 86400000),
          },
          {
            stage: 'INTERVIEW',
            enteredAt: new Date(now - 30 * 86400000),
            completedAt: new Date(now - 8 * 86400000), // 22 days!
          },
          {
            stage: 'OFFER',
            enteredAt: new Date(now - 8 * 86400000),
            completedAt: new Date(now),
          },
        ],
      });

      expect(velocity.timeToFillDays).toBe(40);
      expect(velocity.timeToHireDays).toBe(35);
      expect(velocity.bottlenecks.some((b) => b.includes('INTERVIEW'))).toBe(true);
      expect(velocity.stages.length).toBe(4);
    });
  });

  // =========================================================================
  // 9. OFFER ACCEPTANCE PREDICTION ENGINE
  // =========================================================================
  describe('9. Offer Acceptance Prediction Engine', () => {
    it('should predict high acceptance probability for competitive compensation and swift process', () => {
      const prediction = OfferAcceptancePredictionEngine.predictAcceptance({
        compaRatio: 1.15,
        candidateSource: 'EMPLOYEE_REFERRAL',
        pipelineDays: 18,
        interviewConsensusScore: 92,
        hasCompetingOffers: false,
        salaryHikePercentage: 25,
      });

      expect(prediction.acceptanceProbability).toBeGreaterThanOrEqual(75);
      expect(prediction.probabilityGrade).toBe('VERY_HIGH');
      expect(prediction.riskFactors).toHaveLength(0);
    });

    it('should flag low acceptance probability and risk factors when offer is below expectations', () => {
      const prediction = OfferAcceptancePredictionEngine.predictAcceptance({
        compaRatio: 0.85,
        candidateSource: 'JOB_BOARD',
        pipelineDays: 55,
        interviewConsensusScore: 65,
        hasCompetingOffers: true,
        salaryHikePercentage: 5,
      });

      expect(prediction.acceptanceProbability).toBeLessThan(60);
      expect(prediction.riskFactors.length).toBeGreaterThan(0);
    });
  });
});
