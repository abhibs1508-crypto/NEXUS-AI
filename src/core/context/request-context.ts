import { AsyncLocalStorage } from 'async_hooks';

export interface RequestTrackingContext {
  requestId: string;
  userId?: string;
  organizationId?: string;
  ipAddress?: string;
  endpoint?: string;
  method?: string;
  startTimeMs: number;
}

export const requestContextStorage = new AsyncLocalStorage<RequestTrackingContext>();

export const getRequestContext = (): RequestTrackingContext | undefined => {
  return requestContextStorage.getStore();
};

export const getRequestId = (): string | undefined => {
  return requestContextStorage.getStore()?.requestId;
};

export const updateRequestContextUser = (params: {
  userId: string;
  organizationId: string;
}): void => {
  const store = requestContextStorage.getStore();
  if (store) {
    store.userId = params.userId;
    store.organizationId = params.organizationId;
  }
};
