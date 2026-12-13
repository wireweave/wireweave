import { digestV4 } from '../parser/v4-lexical'
import { NATIVE_RUNTIME } from './native-runtime.generated'

export function getAppRuntimeIdentity() {
  return { executionScope: 'standard-1' as const, digest: digestV4(NATIVE_RUNTIME) }
}
