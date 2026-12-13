import languageSchema from '../../../../docs/spec/schema.json'
import { getAppRuntimeIdentity } from '../app/runtime-metadata'
import { languageSourceResources } from './language-resources'

/** Identity of this Core build and its bundled V4 app runtime. */
export function getToolchainVersions() {
  const { languageVersion, schemaVersion } = languageSchema.$defs.ParsedDocument.properties
  return {
    coreVersion: languageSourceResources.package.version,
    languageVersion: languageVersion.const,
    schemaVersion: schemaVersion.const,
    runtime: getAppRuntimeIdentity(),
  }
}
