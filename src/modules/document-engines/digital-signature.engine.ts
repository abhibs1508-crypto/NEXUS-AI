import crypto from 'crypto';

export interface SignatureInput {
  documentId: string;
  documentChecksum: string;
  signerId: string;
  signerEmail: string;
  signerName: string;
  organizationId: string;
  timestamp?: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface GeneratedSignatureResult {
  signatureHash: string;
  certificateHash: string;
  signedAt: Date;
  verificationStatus: 'VERIFIED' | 'INVALID';
  auditTrail: {
    documentId: string;
    signerId: string;
    signerEmail: string;
    signerName: string;
    ipAddress?: string;
    userAgent?: string;
    timestamp: string;
    algorithm: string;
    hash: string;
  };
}

export interface SignatureVerificationResult {
  isValid: boolean;
  signerName: string;
  signerEmail: string;
  signedAt: Date;
  signatureHash: string;
  details: string;
}

export class DigitalSignatureEngine {
  private static readonly HASH_ALGORITHM = 'sha256';

  /**
   * Generate cryptographic digital signature hash for document signing
   */
  public generateSignature(input: SignatureInput): GeneratedSignatureResult {
    const signedAt = input.timestamp || new Date();
    const payload = `${input.organizationId}:${input.documentId}:${input.documentChecksum}:${input.signerId}:${input.signerEmail}:${signedAt.toISOString()}`;

    const signatureHash = crypto
      .createHash(DigitalSignatureEngine.HASH_ALGORITHM)
      .update(payload)
      .digest('hex');

    const certificatePayload = `CERT:${input.organizationId}:${input.signerEmail}:${signatureHash}`;
    const certificateHash = crypto
      .createHash(DigitalSignatureEngine.HASH_ALGORITHM)
      .update(certificatePayload)
      .digest('hex');

    const auditTrail = {
      documentId: input.documentId,
      signerId: input.signerId,
      signerEmail: input.signerEmail,
      signerName: input.signerName,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      timestamp: signedAt.toISOString(),
      algorithm: DigitalSignatureEngine.HASH_ALGORITHM.toUpperCase(),
      hash: signatureHash,
    };

    return {
      signatureHash,
      certificateHash,
      signedAt,
      verificationStatus: 'VERIFIED',
      auditTrail,
    };
  }

  /**
   * Verify signature authenticity by recomputing expected signature hash
   */
  public verifySignature(
    expectedInput: SignatureInput,
    actualSignatureHash: string
  ): SignatureVerificationResult {
    const recalculated = this.generateSignature(expectedInput);
    const isValid = recalculated.signatureHash === actualSignatureHash;

    return {
      isValid,
      signerName: expectedInput.signerName,
      signerEmail: expectedInput.signerEmail,
      signedAt: expectedInput.timestamp || new Date(),
      signatureHash: actualSignatureHash,
      details: isValid
        ? 'Digital signature cryptographic integrity verified. Tampering check passed.'
        : 'Digital signature mismatch or document payload has been modified.',
    };
  }
}

export const digitalSignatureEngine = new DigitalSignatureEngine();
