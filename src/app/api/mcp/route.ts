import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import { MCP_TOOLS_MANIFEST } from '@/lib/ai-gateway/mcpToolsManifest'
import { executeMcpTool, filterPermittedMcpTools } from '@/lib/ai-gateway/mcpToolRouter'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  })
}

export async function GET(req: NextRequest) {
  const auth = await verifyAiGatewayRequest(req)
  const isSse = req.headers.get('accept')?.includes('text/event-stream')

  if (isSse) {
    // SSE Stream endpoint for Claude Desktop / Cursor
    const responseStream = new TransformStream()
    const writer = responseStream.writable.getWriter()
    const encoder = new TextEncoder()

    // Send initial endpoint event
    const initEvent = `event: endpoint\ndata: ${req.nextUrl.pathname}\n\n`
    writer.write(encoder.encode(initEvent)).catch(() => {})

    return new NextResponse(responseStream.readable, {
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  }

  return NextResponse.json(
    {
      server: 'Contagion AI Gateway & MCP Server',
      status: 'online',
      protocolVersion: '2024-11-05',
      authenticated: auth.authenticated,
      toolsAvailable: MCP_TOOLS_MANIFEST.length,
      documentation: `${req.nextUrl.origin}/admin/ai/gateway`,
    },
    { headers: CORS_HEADERS }
  )
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { jsonrpc = '2.0', id = 1, method, params = {} } = body

    // 1. Initial Handshake
    if (method === 'initialize') {
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: {
              tools: { listChanged: false },
              resources: {},
              prompts: {},
            },
            serverInfo: {
              name: 'contagion-mcp',
              version: '1.0.0',
            },
          },
        },
        { headers: CORS_HEADERS }
      )
    }

    // 2. Notification acknowledgement
    if (method === 'notifications/initialized') {
      return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
    }

    // 3. Tools Discovery (tools/list) — scoped cleanly to caller's API key & Master Killswitches
    if (method === 'tools/list') {
      const auth = await verifyAiGatewayRequest(req)
      if (!auth.authenticated) {
        return NextResponse.json(
          {
            jsonrpc: '2.0',
            id,
            error: {
              code: -32001,
              message: `${auth.error.issue} ${auth.error.resolution}`,
            },
          },
          { headers: CORS_HEADERS }
        )
      }

      const permittedTools = filterPermittedMcpTools(auth.apiKey, auth.settings)
      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id,
          result: {
            tools: permittedTools,
          },
        },
        { headers: CORS_HEADERS }
      )
    }

    // 4. Tool Execution (tools/call)
    if (method === 'tools/call') {
      const toolName = params.name
      const toolArgs = params.arguments || {}

      if (!toolName) {
        return NextResponse.json(
          {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Missing tool name in params' },
          },
          { headers: CORS_HEADERS }
        )
      }

      const executionResult = await executeMcpTool(toolName, toolArgs, req)

      return NextResponse.json(
        {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(executionResult, null, 2),
              },
            ],
            isError: !executionResult.success,
          },
        },
        { headers: CORS_HEADERS }
      )
    }

    // 5. Unrecognized JSON-RPC method
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method '${method}' not found` },
      },
      { headers: CORS_HEADERS }
    )
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json(
      {
        jsonrpc: '2.0',
        error: { code: -32603, message: `Internal server error: ${msg}` },
      },
      { status: 500, headers: CORS_HEADERS }
    )
  }
}
