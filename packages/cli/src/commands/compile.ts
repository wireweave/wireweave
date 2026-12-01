import { linkAndCompileApp } from '@wireweave/core/app'
import { runBundleCommand, type BundleCommandOptions } from './app-bundle.js'

export function compileCommand(opts: BundleCommandOptions): Promise<number> {
  return runBundleCommand('compile', opts, (bundle) => {
    const result = linkAndCompileApp(bundle)
    return result.ok ? { ok: true, value: result.value.html } : result
  })
}
