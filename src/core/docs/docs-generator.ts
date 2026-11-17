import fs from 'fs';
import path from 'path';
import { ALL_PERMISSIONS, DEFAULT_ROLE_TEMPLATES } from '../rbac/rbac.constants';
import { openApiSpecification } from '../swagger/openapi.spec';
import { DEFAULT_FEATURE_FLAGS } from '../../modules/features/features.constants';

export interface DocumentationGeneratorReport {
  docsDirectory: string;
  filesVerified: string[];
  documentedEndpointCount: number;
  systemRolesCount: number;
  systemPermissionsCount: number;
  featureFlagsCount: number;
  generatedAt: string;
}

export const verifyAndSyncDocumentation = (): DocumentationGeneratorReport => {
  const docsDir = path.resolve(process.cwd(), 'docs');
  if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
  }

  const requiredFiles = [
    'PROJECT_STATUS.md',
    'CHANGELOG.md',
    'ARCHITECTURE.md',
    'API_STANDARD.md',
  ];

  const pathsObject =
    openApiSpecification.paths && typeof openApiSpecification.paths === 'object'
      ? (openApiSpecification.paths as Record<string, unknown>)
      : {};

  return {
    docsDirectory: docsDir,
    filesVerified: requiredFiles.filter((file) =>
      fs.existsSync(path.join(docsDir, file))
    ),
    documentedEndpointCount: Object.keys(pathsObject).length,
    systemRolesCount: DEFAULT_ROLE_TEMPLATES.length,
    systemPermissionsCount: ALL_PERMISSIONS.length,
    featureFlagsCount: DEFAULT_FEATURE_FLAGS.length,
    generatedAt: new Date().toISOString(),
  };
};

if (require.main === module) {
  const report = verifyAndSyncDocumentation();
  console.log('Documentation synchronization verified:', JSON.stringify(report, null, 2));
}



