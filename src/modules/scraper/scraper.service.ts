import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { z } from 'zod';
import {
  ApiEndpoint,
  ExtractionResult,
} from './interfaces/api-endpoint.interface';

// Type definitions for the SDK (since we use dynamic import)
type SDKMessage = {
  type: string;
  subtype?: string;
  result?: string;
};

type Query = AsyncGenerator<SDKMessage, void>;

type QueryFn = (params: {
  prompt: string;
  options?: Record<string, unknown>;
}) => Query;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ToolFn = (
  name: string,
  description: string,
  schema: Record<string, z.ZodType>,
  handler: (args: { url: string }) => Promise<{
    content: Array<{ type: string; text: string }>;
    isError?: boolean;
  }>,
) => unknown;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CreateSdkMcpServerFn = (options: Record<string, unknown>) => unknown;

interface ParsedAgentResponse {
  endpoints?: Array<{
    method?: string;
    url?: string;
    headers?: Record<string, string>;
    bodySchema?: Record<string, unknown>;
    queryParams?: Record<string, string>;
    description?: string;
  }>;
  metadata?: {
    baseUrl?: string;
    apiVersion?: string;
  };
  javascriptFilesAnalyzed?: number;
}

@Injectable()
export class ScraperService implements OnModuleInit {
  private readonly logger = new Logger(ScraperService.name);
  private query: QueryFn;
  private tool: ToolFn;
  private createSdkMcpServer: CreateSdkMcpServerFn;
  private sdkLoaded = false;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    await this.loadSdk();
  }

  private async loadSdk(): Promise<void> {
    if (this.sdkLoaded) return;

    try {
      // Use Function constructor to preserve dynamic import (TypeScript converts import() to require())
      const importModule = new Function(
        'modulePath',
        'return import(modulePath)',
      ) as (modulePath: string) => Promise<{
        query: QueryFn;
        tool: ToolFn;
        createSdkMcpServer: CreateSdkMcpServerFn;
      }>;

      const sdk = await importModule('@anthropic-ai/claude-agent-sdk');
      this.query = sdk.query;
      this.tool = sdk.tool;
      this.createSdkMcpServer = sdk.createSdkMcpServer;
      this.sdkLoaded = true;
      this.logger.log('Claude Agent SDK loaded successfully');
    } catch (error) {
      this.logger.error('Failed to load Claude Agent SDK', error);
      throw error;
    }
  }

  async extractApis(
    url: string,
    maxDepth: number = 2,
  ): Promise<ExtractionResult> {
    if (!this.sdkLoaded) {
      await this.loadSdk();
    }

    this.logger.log(`Starting API extraction for: ${url}`);

    const mcpServer = this.createMcpServer();
    const prompt = this.buildExtractionPrompt(url, maxDepth);

    const queryResult = this.query({
      prompt,
      options: {
        mcpServers: {
          'web-scraper': mcpServer,
        },
        model: 'claude-sonnet-4-6',
        tools: [],
        disallowedTools: [
          'Bash',
          'Edit',
          'Write',
          'Agent',
          'Glob',
          'Grep',
          'Read',
        ],
      },
    });

    let resultText = '';

    for await (const message of queryResult) {
      if (this.isResultSuccess(message)) {
        resultText = message.result || '';
        break;
      }
    }

    const result = this.parseAgentResponse(url, resultText);

    this.logger.log(
      `Extraction complete. Found ${result.endpoints.length} endpoints`,
    );

    return result;
  }

  private isResultSuccess(
    message: SDKMessage,
  ): message is SDKMessage & { result: string } {
    return message.type === 'result' && message.subtype === 'success';
  }

  private createMcpServer() {
    const httpService = this.httpService;
    const logger = this.logger;

    const fetchWebpageTool = this.tool(
      'fetch_webpage',
      'Fetches the HTML content of a webpage. Use this to get the initial HTML and find JavaScript file references.',
      {
        url: z.string().url().describe('The URL of the webpage to fetch'),
      },
      async ({ url }) => {
        logger.debug(`Fetching webpage: ${url}`);
        try {
          const { data } = await firstValueFrom(
            httpService.get<string>(url, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                Accept:
                  'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
              },
              responseType: 'text',
              timeout: 15000,
            }),
          );
          return { content: [{ type: 'text' as const, text: data }] };
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Unknown error';
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error fetching webpage: ${message}`,
              },
            ],
            isError: true,
          };
        }
      },
    );

    const fetchJavaScriptTool = this.tool(
      'fetch_javascript',
      'Fetches the content of a JavaScript file. Use this to analyze JS files for API calls.',
      {
        url: z
          .string()
          .url()
          .describe('The full URL of the JavaScript file to fetch'),
      },
      async ({ url }) => {
        logger.debug(`Fetching JavaScript: ${url}`);
        try {
          const { data } = await firstValueFrom(
            httpService.get<string>(url, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                Accept: 'application/javascript,text/javascript,*/*;q=0.8',
              },
              responseType: 'text',
              timeout: 15000,
            }),
          );
          return { content: [{ type: 'text' as const, text: data }] };
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Unknown error';
          return {
            content: [
              {
                type: 'text' as const,
                text: `Error fetching JavaScript: ${message}`,
              },
            ],
            isError: true,
          };
        }
      },
    );

    return this.createSdkMcpServer({
      name: 'web-scraper',
      version: '1.0.0',
      tools: [fetchWebpageTool, fetchJavaScriptTool],
    });
  }

  private buildExtractionPrompt(url: string, maxDepth: number): string {
    return `Analyze the webpage at ${url} and extract all API endpoints.

## Instructions

1. Use the fetch_webpage tool to get the HTML content of the page
2. Find all JavaScript file references (script src attributes) and fetch the most relevant ones using fetch_javascript (limit to ${maxDepth} levels of imports)
3. Analyze the HTML and JavaScript code for:
   - fetch() calls and their URLs
   - axios requests (axios.get, axios.post, etc.)
   - XMLHttpRequest usage
   - API base URLs and endpoint patterns
   - Request methods (GET, POST, PUT, DELETE, PATCH)
   - Request headers being set
   - Request body structures

## Output Format

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):

{
  "endpoints": [
    {
      "method": "GET|POST|PUT|PATCH|DELETE",
      "url": "the full or relative API URL",
      "headers": { "header-name": "header-value" },
      "bodySchema": { "fieldName": "fieldType" },
      "queryParams": { "paramName": "description" },
      "description": "what this endpoint does"
    }
  ],
  "metadata": {
    "baseUrl": "detected API base URL if any",
    "apiVersion": "detected API version if any"
  },
  "javascriptFilesAnalyzed": 0
}

If no APIs are found, return an empty endpoints array. Always return valid JSON.`;
  }

  private parseAgentResponse(
    sourceUrl: string,
    response: string,
  ): ExtractionResult {
    const result: ExtractionResult = {
      sourceUrl,
      endpoints: [],
      extractedAt: new Date().toISOString(),
      javascriptFilesAnalyzed: 0,
    };

    try {
      // Try to find JSON in the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]) as ParsedAgentResponse;

        if (Array.isArray(parsed.endpoints)) {
          result.endpoints = parsed.endpoints.map(
            (ep): ApiEndpoint => ({
              method: (ep.method as ApiEndpoint['method']) || 'GET',
              url: ep.url || '',
              headers: ep.headers,
              bodySchema: ep.bodySchema,
              queryParams: ep.queryParams,
              description: ep.description,
            }),
          );
        }

        result.javascriptFilesAnalyzed = parsed.javascriptFilesAnalyzed ?? 0;
        result.metadata = parsed.metadata;
      }
    } catch (error) {
      this.logger.warn(`Failed to parse agent response: ${error}`);
    }

    return result;
  }
}
