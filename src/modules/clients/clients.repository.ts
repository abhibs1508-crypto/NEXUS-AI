import { Client, ClientContact, Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import {
  CreateClientContactInput,
  CreateClientInput,
  ListClientsQuery,
  UpdateClientInput,
} from './clients.types';

export class ClientsRepository {
  public async create(organizationId: string, data: CreateClientInput): Promise<Client> {
    return prisma.client.create({
      data: {
        organizationId,
        name: data.name,
        industry: data.industry,
        website: data.website,
        contractValue: data.contractValue ?? 0,
        accountManagerId: data.accountManagerId,
        status: data.status ?? 'ACTIVE',
      },
      include: {
        accountManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        contacts: true,
      },
    });
  }

  public async findById(organizationId: string, id: string) {
    return prisma.client.findFirst({
      where: { id, organizationId },
      include: {
        accountManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        contacts: true,
        projects: {
          select: {
            id: true,
            code: true,
            name: true,
            status: true,
            health: true,
            budget: true,
            completionPercentage: true,
          },
        },
      },
    });
  }

  public async findByName(organizationId: string, name: string): Promise<Client | null> {
    return prisma.client.findFirst({
      where: { organizationId, name: { equals: name } },
    });
  }

  public async list(organizationId: string, query: ListClientsQuery) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const where: Prisma.ClientWhereInput = {
      organizationId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.industry ? { industry: { contains: query.industry } } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search } },
              { industry: { contains: query.search } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          accountManager: {
            select: {
              id: true,
              employeeCode: true,
              user: { select: { firstName: true, lastName: true, email: true } },
            },
          },
          contacts: true,
          _count: { select: { projects: true } },
        },
      }),
      prisma.client.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  public async update(
    _organizationId: string,
    id: string,
    data: UpdateClientInput
  ): Promise<Client> {
    return prisma.client.update({
      where: { id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.industry !== undefined ? { industry: data.industry } : {}),
        ...(data.website !== undefined ? { website: data.website } : {}),
        ...(data.contractValue !== undefined ? { contractValue: data.contractValue } : {}),
        ...(data.accountManagerId !== undefined ? { accountManagerId: data.accountManagerId } : {}),
        ...(data.status !== undefined ? { status: data.status } : {}),
      },
      include: {
        accountManager: {
          select: {
            id: true,
            employeeCode: true,
            user: { select: { firstName: true, lastName: true, email: true } },
          },
        },
        contacts: true,
      },
    });
  }

  public async addContact(
    clientId: string,
    data: CreateClientContactInput
  ): Promise<ClientContact> {
    return prisma.clientContact.create({
      data: {
        clientId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        designation: data.designation,
        isPrimary: data.isPrimary ?? false,
      },
    });
  }
}

export const clientsRepository = new ClientsRepository();
