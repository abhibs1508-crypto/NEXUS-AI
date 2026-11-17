import { AppError } from '../../core/exceptions/app-error';
import { ErrorCode } from '../../core/exceptions/error-codes';
import { auditService } from '../audit/audit.service';
import { ClientsRepository, clientsRepository } from './clients.repository';
import {
  CreateClientContactInput,
  CreateClientInput,
  ListClientsQuery,
  UpdateClientInput,
} from './clients.types';

export class ClientsService {
  constructor(private readonly repository: ClientsRepository = clientsRepository) {}

  public async createClient(organizationId: string, input: CreateClientInput) {
    const existing = await this.repository.findByName(organizationId, input.name);
    if (existing) {
      throw AppError.conflict(ErrorCode.CLIENT_ALREADY_EXISTS, `Client '${input.name}' already exists`);
    }

    const created = await this.repository.create(organizationId, input);

    await auditService.record({
      organizationId,
      action: 'CLIENT_CREATED',
      resource: 'clients',
      resourceId: created.id,
      newValue: { name: created.name, contractValue: created.contractValue, status: created.status },
    });

    return created;
  }

  public async getClientById(organizationId: string, id: string) {
    const client = await this.repository.findById(organizationId, id);
    if (!client) {
      throw AppError.notFound(ErrorCode.CLIENT_NOT_FOUND, `Client with id '${id}' not found`);
    }
    return client;
  }

  public async listClients(organizationId: string, query: ListClientsQuery) {
    return this.repository.list(organizationId, query);
  }

  public async updateClient(organizationId: string, id: string, input: UpdateClientInput) {
    const existing = await this.repository.findById(organizationId, id);
    if (!existing) {
      throw AppError.notFound(ErrorCode.CLIENT_NOT_FOUND, `Client with id '${id}' not found`);
    }

    if (input.name && input.name !== existing.name) {
      const duplicate = await this.repository.findByName(organizationId, input.name);
      if (duplicate && duplicate.id !== id) {
        throw AppError.conflict(ErrorCode.CLIENT_ALREADY_EXISTS, `Client '${input.name}' already exists`);
      }
    }

    const updated = await this.repository.update(organizationId, id, input);

    await auditService.record({
      organizationId,
      action: 'CLIENT_UPDATED',
      resource: 'clients',
      resourceId: id,
      oldValue: { name: existing.name, contractValue: existing.contractValue, status: existing.status },
      newValue: { name: updated.name, contractValue: updated.contractValue, status: updated.status },
    });

    return updated;
  }

  public async addContact(organizationId: string, clientId: string, input: CreateClientContactInput) {
    const client = await this.repository.findById(organizationId, clientId);
    if (!client) {
      throw AppError.notFound(ErrorCode.CLIENT_NOT_FOUND, `Client with id '${clientId}' not found`);
    }

    const contact = await this.repository.addContact(clientId, input);

    await auditService.record({
      organizationId,
      action: 'CLIENT_UPDATED',
      resource: 'client_contacts',
      resourceId: contact.id,
      newValue: { clientId, contactName: contact.name, email: contact.email },
    });

    return contact;
  }
}

export const clientsService = new ClientsService();
