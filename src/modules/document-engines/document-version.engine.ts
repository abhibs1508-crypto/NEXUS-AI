export interface VersionCalculationInput {
  currentVersion: string;
  isMajor: boolean;
}

export interface VersionCalculationResult {
  nextVersion: string;
  isMajor: boolean;
  previousVersion: string;
}

export interface VersionDiffResult {
  previousVersion: string;
  targetVersion: string;
  fileSizeDeltaBytes: number;
  hasFileChanged: boolean;
  changeSummary: string;
}

export class DocumentVersionEngine {
  /**
   * Parse semantic version string "X.Y" into [major, minor]
   */
  public parseVersion(version: string): { major: number; minor: number } {
    const parts = version.trim().split('.');
    const major = parseInt(parts[0] || '1', 10);
    const minor = parseInt(parts[1] || '0', 10);
    return {
      major: isNaN(major) || major < 1 ? 1 : major,
      minor: isNaN(minor) || minor < 0 ? 0 : minor,
    };
  }

  /**
   * Calculate next version string based on whether update is major or minor
   */
  public calculateNextVersion(input: VersionCalculationInput): VersionCalculationResult {
    const { major, minor } = this.parseVersion(input.currentVersion);

    if (input.isMajor) {
      const nextMajor = major + 1;
      return {
        nextVersion: `${nextMajor}.0`,
        isMajor: true,
        previousVersion: input.currentVersion,
      };
    } else {
      const nextMinor = minor + 1;
      return {
        nextVersion: `${major}.${nextMinor}`,
        isMajor: false,
        previousVersion: input.currentVersion,
      };
    }
  }

  /**
   * Compute difference summary between two document versions
   */
  public computeVersionDiff(
    previous: { versionNumber: string; fileSize: number; checksumSha256?: string | null },
    target: { versionNumber: string; fileSize: number; checksumSha256?: string | null; changeSummary?: string | null }
  ): VersionDiffResult {
    const fileSizeDeltaBytes = target.fileSize - previous.fileSize;
    const hasFileChanged = previous.checksumSha256 !== target.checksumSha256;

    let changeSummary = target.changeSummary || 'Version updated';
    if (hasFileChanged) {
      changeSummary += ` (File modified: delta ${fileSizeDeltaBytes >= 0 ? '+' : ''}${fileSizeDeltaBytes} bytes)`;
    } else {
      changeSummary += ' (Metadata/Content update, file binary identical)';
    }

    return {
      previousVersion: previous.versionNumber,
      targetVersion: target.versionNumber,
      fileSizeDeltaBytes,
      hasFileChanged,
      changeSummary,
    };
  }

  /**
   * Validate if a rollback to the target version is permissible
   */
  public validateRollback(
    currentVersion: string,
    targetVersion: string,
    availableVersions: string[]
  ): { isValid: boolean; error?: string } {
    if (!availableVersions.includes(targetVersion)) {
      return {
        isValid: false,
        error: `Target version ${targetVersion} does not exist in version history`,
      };
    }

    if (currentVersion === targetVersion) {
      return {
        isValid: false,
        error: `Document is already at version ${targetVersion}. Cannot rollback to the same version.`,
      };
    }

    return { isValid: true };
  }

  /**
   * Determine new version string resulting from a rollback
   * A rollback produces a minor increment over the current version to preserve chronological history
   */
  public getRollbackVersion(currentVersion: string): string {
    const next = this.calculateNextVersion({ currentVersion, isMajor: false });
    return next.nextVersion;
  }
}

export const documentVersionEngine = new DocumentVersionEngine();
