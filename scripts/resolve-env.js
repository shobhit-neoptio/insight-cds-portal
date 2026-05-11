/**
 * Two-file environment resolver for Vite.
 *
 * Reads ENV_NAME from OS environment or base .env, then copies
 * .env.{ENV_NAME} → .env.local so Vite picks up the correct values.
 *
 * Exits with code 1 (failing the build) if:
 *   - ENV_NAME is not set anywhere
 *   - .env.{ENV_NAME} does not exist
 */

import { existsSync, readFileSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const projectRoot = resolve(__dirname, '..')

function fatal(message) {
  console.error(`\n  FATAL CONFIGURATION ERROR\n  ${message}\n`)
  process.exit(1)
}

function readEnvNameFromFile(filePath) {
  if (!existsSync(filePath)) return null
  const content = readFileSync(filePath, 'utf-8')
  const match = content.match(/^ENV_NAME=(.+)$/m)
  return match ? match[1].trim() : null
}

function resolveEnv() {
  // 1. Check OS environment for ENV_NAME
  let envName = process.env.ENV_NAME

  // 2. If not found, load from base .env
  if (!envName) {
    const baseEnvPath = resolve(projectRoot, '.env')
    envName = readEnvNameFromFile(baseEnvPath)
  }

  // 3. Validate
  if (!envName) {
    fatal(
      'ENV_NAME is not set. ' +
      'Set it as an OS environment variable or in the base .env file.'
    )
  }

  // 4. Check environment-specific file exists
  const envFileName = `.env.${envName}`
  const envFilePath = resolve(projectRoot, envFileName)

  if (!existsSync(envFilePath)) {
    fatal(
      `Environment file '${envFileName}' does not exist at ${projectRoot}. ` +
      `Expected file for ENV_NAME='${envName}'.`
    )
  }

  // 5. Copy to .env.local for Vite to pick up
  const targetPath = resolve(projectRoot, '.env.local')
  copyFileSync(envFilePath, targetPath)

  console.log(`  env resolved: ${envName} (${envFileName} → .env.local)`)
}

resolveEnv()
