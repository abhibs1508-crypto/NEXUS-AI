import { z } from 'zod';

export const evaluateSkillGapSchema = z.object({
  body: z.object({
    employeeId: z.string().uuid(),
    designationId: z.string().uuid().optional(),
    benchmarks: z.array(
      z.object({
        skillName: z.string().min(2),
        requiredLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']),
        isCritical: z.boolean().optional(),
        recommendedCourseId: z.string().uuid().optional(),
      })
    ),
  }),
});

export const getEmployeeSkillGapSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid(),
  }),
});

export const getLearningRecommendationsSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid(),
  }),
});

export const evaluatePromotionReadinessSchema = z.object({
  params: z.object({
    employeeId: z.string().uuid(),
  }),
});
