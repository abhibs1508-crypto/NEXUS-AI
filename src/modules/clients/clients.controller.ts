import { Request, Response } from 'express';
import { sendSuccess } from '../../core/utils/response.util';
import { ClientsService, clientsService } from './clients.service';

export class ClientsController {
  constructor(private readonly service: ClientsService = clientsService) {}

  public create = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const client = await this.service.createClient(organizationId, req.body);
    sendSuccess(res, 'Client created successfully', client, 201);
  };

  public getById = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const client = await this.service.getClientById(organizationId, id);
    sendSuccess(res, 'Client retrieved successfully', client);
  };

  public list = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const result = await this.service.listClients(organizationId, req.query);
    sendSuccess(res, 'Clients retrieved successfully', result);
  };

  public update = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const updated = await this.service.updateClient(organizationId, id, req.body);
    sendSuccess(res, 'Client updated successfully', updated);
  };

  public addContact = async (req: Request, res: Response): Promise<void> => {
    const organizationId = req.user!.organizationId;
    const { id } = req.params;
    const contact = await this.service.addContact(organizationId, id, req.body);
    sendSuccess(res, 'Client contact added successfully', contact, 201);
  };
}

export const clientsController = new ClientsController();
