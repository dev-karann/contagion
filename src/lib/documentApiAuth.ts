import { NextRequest } from 'next/server'
import { verifyExternalApiAuth, type ExternalApiAuthResult } from '@/lib/apiKeyAuth'

export type DocumentAuthResult = ExternalApiAuthResult

/**
 * Validates that an incoming document API request originates from an authenticated Admin
 * session, authorized webhook secret, or scoped AI Gateway API key.
 */
export async function verifyDocumentApiAuth(
  req: NextRequest,
  requiredScope?: 'documents:read' | 'documents:create_link' | 'documents:dispatch'
): Promise<DocumentAuthResult> {
  return verifyExternalApiAuth(req, {
    allowedScopes: ['documents:read', 'documents:create_link', 'documents:dispatch'],
    requiredScope,
    scopeErrorMessage: (keyName) =>
      `API key '${keyName}' does not have document permissions (requires documents:read, documents:create_link, or documents:dispatch).`,
  })
}
