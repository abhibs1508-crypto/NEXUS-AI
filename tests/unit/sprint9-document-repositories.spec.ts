import { prisma } from '../../src/config/database';
import { documentsRepository } from '../../src/modules/documents/documents.repository';

describe('Sprint 9: Documents Repository Unit Tests', () => {
  const orgId = 'org-repo-uuid';
  const docId = 'doc-repo-uuid';
  const ownerId = 'user-repo-uuid';

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should call prisma.document.create and findFirst', async () => {
    const mockDoc = { id: docId, documentNumber: 'DOC-1', title: 'Test' } as any;
    jest.spyOn(prisma.document, 'create').mockResolvedValue(mockDoc);
    jest.spyOn(prisma.document, 'findFirst').mockResolvedValue(mockDoc);

    const created = await documentsRepository.createDocument(orgId, 'DOC-1', ownerId, {
      title: 'Test',
      documentType: 'POLICY' as any,
      fileType: 'PDF' as any,
      fileUrl: 'url',
      fileSize: 100,
    });
    expect(created.id).toBe(docId);

    const found = await documentsRepository.findDocumentById(orgId, docId);
    expect(found?.id).toBe(docId);

    const foundByNum = await documentsRepository.findDocumentByNumber(orgId, 'DOC-1');
    expect(foundByNum?.id).toBe(docId);
  });

  it('should list and update documents', async () => {
    jest.spyOn(prisma.document, 'findMany').mockResolvedValue([{ id: docId }] as any);
    jest.spyOn(prisma.document, 'count').mockResolvedValue(1);
    jest.spyOn(prisma.document, 'update').mockResolvedValue({ id: docId, title: 'Updated' } as any);
    jest.spyOn(prisma.document, 'delete').mockResolvedValue({ id: docId } as any);

    const list = await documentsRepository.listDocuments(orgId, { page: 1, limit: 10, query: 'Test' });
    expect(list.total).toBe(1);

    const updated = await documentsRepository.updateDocument(orgId, docId, { title: 'Updated' });
    expect(updated.title).toBe('Updated');

    const deleted = await documentsRepository.deleteDocument(docId);
    expect(deleted.id).toBe(docId);
  });

  it('should manage versions', async () => {
    jest.spyOn(prisma.documentVersion, 'create').mockResolvedValue({ id: 'v-1', versionNumber: '1.0' } as any);
    jest.spyOn(prisma.documentVersion, 'findMany').mockResolvedValue([{ id: 'v-1' }] as any);
    jest.spyOn(prisma.documentVersion, 'findUnique').mockResolvedValue({ id: 'v-1', versionNumber: '1.0' } as any);

    const ver = await documentsRepository.createVersion(docId, '1.0', ownerId, {
      fileUrl: 'url',
      fileSize: 100,
    });
    expect(ver.versionNumber).toBe('1.0');

    const list = await documentsRepository.findVersions(docId);
    expect(list).toHaveLength(1);

    const foundVer = await documentsRepository.findVersionByNumber(docId, '1.0');
    expect(foundVer?.versionNumber).toBe('1.0');
  });

  it('should manage categories and folders', async () => {
    jest.spyOn(prisma.documentCategory, 'create').mockResolvedValue({ id: 'c-1', name: 'Legal' } as any);
    jest.spyOn(prisma.documentCategory, 'findMany').mockResolvedValue([{ id: 'c-1' }] as any);
    jest.spyOn(prisma.documentCategory, 'findFirst').mockResolvedValue({ id: 'c-1' } as any);

    const cat = await documentsRepository.createCategory(orgId, { name: 'Legal', code: 'CAT-LEG' });
    expect(cat.id).toBe('c-1');
    const cats = await documentsRepository.findCategories(orgId);
    expect(cats).toHaveLength(1);
    const catFound = await documentsRepository.findCategoryById(orgId, 'c-1');
    expect(catFound?.id).toBe('c-1');

    jest.spyOn(prisma.documentFolder, 'create').mockResolvedValue({ id: 'f-1', path: '/docs' } as any);
    jest.spyOn(prisma.documentFolder, 'findMany').mockResolvedValue([{ id: 'f-1' }] as any);
    jest.spyOn(prisma.documentFolder, 'findFirst').mockResolvedValue({ id: 'f-1' } as any);

    const fld = await documentsRepository.createFolder(orgId, ownerId, { name: 'Docs' }, '/docs');
    expect(fld.id).toBe('f-1');
    const flds = await documentsRepository.findFolders(orgId);
    expect(flds).toHaveLength(1);
    const fldFound = await documentsRepository.findFolderById(orgId, 'f-1');
    expect(fldFound?.id).toBe('f-1');
  });

  it('should sync tags and metadata', async () => {
    jest.spyOn(prisma.documentTag, 'upsert').mockResolvedValue({ id: 'tag-1' } as any);
    jest.spyOn(prisma.documentTagMapping, 'upsert').mockResolvedValue({} as any);
    jest.spyOn(prisma.documentMetadata, 'upsert').mockResolvedValue({} as any);

    await expect(documentsRepository.syncTags(orgId, docId, ['Security'])).resolves.not.toThrow();
    await expect(documentsRepository.syncMetadata(docId, { author: 'Alice' })).resolves.not.toThrow();
  });

  it('should manage approvals and review history', async () => {
    jest.spyOn(prisma.documentApproval, 'create').mockResolvedValue({ id: 'appr-1' } as any);
    jest.spyOn(prisma.documentApproval, 'update').mockResolvedValue({ id: 'appr-1', status: 'APPROVED' } as any);
    jest.spyOn(prisma.documentReviewHistory, 'create').mockResolvedValue({ id: 'rev-1' } as any);

    const appr = await documentsRepository.createApproval(docId, { workflowStep: 1, approverId: ownerId });
    expect(appr.id).toBe('appr-1');

    const updated = await documentsRepository.updateApproval('appr-1', { status: 'APPROVED' });
    expect(updated.status).toBe('APPROVED');

    const hist = await documentsRepository.recordReviewHistory(docId, ownerId, 'APPROVED');
    expect(hist.id).toBe('rev-1');
  });

  it('should manage digital signatures', async () => {
    jest.spyOn(prisma.documentSignature, 'create').mockResolvedValue({ id: 'sig-1', signatureHash: 'hash-abc' } as any);
    jest.spyOn(prisma.documentSignature, 'findFirst').mockResolvedValue({ id: 'sig-1', signatureHash: 'hash-abc' } as any);

    const sig = await documentsRepository.createSignature(docId, {
      signerId: ownerId,
      signerEmail: 'john@nexus.io',
      signerName: 'John',
      signatureHash: 'hash-abc',
      certificateHash: 'cert-hash',
    });
    expect(sig.signatureHash).toBe('hash-abc');

    const foundSig = await documentsRepository.findSignatureByHash('hash-abc');
    expect(foundSig?.id).toBe('sig-1');
  });

  it('should manage retention policies, expiry rules, shares, comments, search index, and audit logs', async () => {
    jest.spyOn(prisma.documentRetentionPolicy, 'create').mockResolvedValue({ id: 'rp-1' } as any);
    jest.spyOn(prisma.documentRetentionPolicy, 'findMany').mockResolvedValue([{ id: 'rp-1' }] as any);
    jest.spyOn(prisma.documentRetentionPolicy, 'findFirst').mockResolvedValue({ id: 'rp-1' } as any);
    jest.spyOn(prisma.documentRetentionEvent, 'create').mockResolvedValue({ id: 're-1' } as any);

    const rp = await documentsRepository.createRetentionPolicy(orgId, {
      name: 'Tax Policy',
      documentType: 'PAYROLL_DOCUMENT' as any,
      retentionYears: 7,
    });
    expect(rp.id).toBe('rp-1');

    const rps = await documentsRepository.findRetentionPolicies(orgId);
    expect(rps).toHaveLength(1);

    const rpFound = await documentsRepository.findRetentionPolicyByType(orgId, 'PAYROLL_DOCUMENT' as any);
    expect(rpFound?.id).toBe('rp-1');

    const re = await documentsRepository.recordRetentionEvent(docId, ownerId, 'LEGAL_HOLD_APPLIED');
    expect(re.id).toBe('re-1');

    jest.spyOn(prisma.documentExpiryRule, 'create').mockResolvedValue({ id: 'er-1' } as any);
    jest.spyOn(prisma.documentExpiryRule, 'findMany').mockResolvedValue([{ id: 'er-1' }] as any);

    const er = await documentsRepository.createExpiryRule(orgId, {
      documentType: 'EMPLOYEE_DOCUMENT' as any,
      ruleName: 'Passport Rule',
      alertDays: [90, 60, 30, 7],
    });
    expect(er.id).toBe('er-1');

    const ers = await documentsRepository.findExpiryRules(orgId);
    expect(ers).toHaveLength(1);

    jest.spyOn(prisma.documentShare, 'create').mockResolvedValue({ id: 'sh-1', shareToken: 'tok' } as any);
    jest.spyOn(prisma.documentShare, 'findUnique').mockResolvedValue({ id: 'sh-1' } as any);

    const sh = await documentsRepository.createShare(docId, ownerId, 'tok', { sharedWithEmail: 'aud@nexus.io' });
    expect(sh.id).toBe('sh-1');

    const shFound = await documentsRepository.findShareByToken('tok');
    expect(shFound?.id).toBe('sh-1');

    jest.spyOn(prisma.documentComment, 'create').mockResolvedValue({ id: 'cm-1' } as any);
    const cm = await documentsRepository.addComment(docId, ownerId, 'Remark');
    expect(cm.id).toBe('cm-1');

    jest.spyOn(prisma.documentAccessLog, 'create').mockResolvedValue({} as any);
    await expect(documentsRepository.recordAccessLog(docId, 'VIEW')).resolves.not.toThrow();

    jest.spyOn(prisma.documentAuditEvent, 'create').mockResolvedValue({} as any);
    await expect(documentsRepository.recordAuditEvent(docId, 'CREATED', ownerId)).resolves.not.toThrow();

    jest.spyOn(prisma.documentSearchIndex, 'upsert').mockResolvedValue({} as any);
    await expect(documentsRepository.saveSearchIndex(docId, orgId, 'vector', ['word'])).resolves.not.toThrow();
  });
});
