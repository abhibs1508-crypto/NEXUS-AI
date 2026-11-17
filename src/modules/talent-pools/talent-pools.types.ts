export interface CreateTalentPoolInput {
  name: string;
  description?: string;
  tags?: string[];
}

export interface AddCandidateToPoolInput {
  candidateId: string;
  notes?: string;
}

export interface TalentPoolFilterQuery {
  page?: number;
  limit?: number;
  search?: string;
}
