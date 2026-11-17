export interface ClientDto {
  id: string;
  organizationId: string;
  name: string;
  industry: string | null;
  website: string | null;
  contractValue: number;
  accountManagerId: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  accountManager?: {
    id: string;
    employeeCode: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
  } | null;
  contacts?: ClientContactDto[];
  projectsCount?: number;
}

export interface ClientContactDto {
  id: string;
  clientId: string;
  name: string;
  email: string;
  phone: string | null;
  designation: string | null;
  isPrimary: boolean;
  createdAt: Date;
}

export interface CreateClientInput {
  name: string;
  industry?: string;
  website?: string;
  contractValue?: number;
  accountManagerId?: string;
  status?: string;
}

export interface UpdateClientInput {
  name?: string;
  industry?: string;
  website?: string;
  contractValue?: number;
  accountManagerId?: string;
  status?: string;
}

export interface CreateClientContactInput {
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  isPrimary?: boolean;
}

export interface ListClientsQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  industry?: string;
}
