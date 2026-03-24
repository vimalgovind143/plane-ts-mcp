/**
 * Error Handling Tests
 * 
 * Tests for error classes and API error handling.
 */

import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { PlaneClient } from '../src/client.js';
import {
  PlaneAPIError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from '../src/utils/errors.js';

// Mock node-fetch
vi.mock('node-fetch', () => ({
  default: vi.fn(),
}));

import fetch from 'node-fetch';

const mockFetch = fetch as Mock;

describe('Error Classes', () => {
  describe('PlaneAPIError', () => {
    it('should create error with status code and body', () => {
      const error = new PlaneAPIError('API Error', 500, '{"error": "Internal"}');

      expect(error.message).toBe('API Error');
      expect(error.statusCode).toBe(500);
      expect(error.responseBody).toBe('{"error": "Internal"}');
      expect(error.name).toBe('PlaneAPIError');
    });
  });

  describe('AuthenticationError', () => {
    it('should create 401 error', () => {
      const error = new AuthenticationError('Invalid API key');

      expect(error.message).toBe('Invalid API key');
      expect(error.statusCode).toBe(401);
      expect(error.name).toBe('AuthenticationError');
    });
  });

  describe('NotFoundError', () => {
    it('should create 404 error with resource info', () => {
      const error = new NotFoundError('Issue', 'issue-123');

      expect(error.message).toBe('Issue not found: issue-123');
      expect(error.statusCode).toBe(404);
      expect(error.name).toBe('NotFoundError');
    });
  });

  describe('RateLimitError', () => {
    it('should create 429 error with retry info', () => {
      const error = new RateLimitError('Too many requests', 60);

      expect(error.message).toBe('Too many requests');
      expect(error.statusCode).toBe(429);
      expect(error.retryAfter).toBe(60);
      expect(error.name).toBe('RateLimitError');
    });

    it('should work without retryAfter', () => {
      const error = new RateLimitError('Too many requests');

      expect(error.retryAfter).toBeUndefined();
    });
  });

  describe('ValidationError', () => {
    it('should create 400 error with field info', () => {
      const error = new ValidationError('Invalid value', 'priority');

      expect(error.message).toBe('Invalid value');
      expect(error.statusCode).toBe(400);
      expect(error.field).toBe('priority');
      expect(error.name).toBe('ValidationError');
    });
  });
});

describe('PlaneClient Error Handling', () => {
  let client: PlaneClient;

  beforeEach(() => {
    vi.clearAllMocks();
    client = new PlaneClient({
      baseUrl: 'https://api.plane.so',
      apiKey: 'test-key',
      workspaceSlug: 'test-ws',
      maxRetries: 2,
    });
  });

  describe('HTTP 401 - Authentication Error', () => {
    it('should throw AuthenticationError on 401', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        text: () => Promise.resolve('Unauthorized'),
      });

      await expect(client.listWorkspaces()).rejects.toThrow(AuthenticationError);
    });

    it('should not retry on 401', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 401,
        text: () => Promise.resolve('Unauthorized'),
      });

      await expect(client.listWorkspaces()).rejects.toThrow();

      // Should only be called once (no retries)
      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('HTTP 404 - Not Found Error', () => {
    it('should throw NotFoundError on 404', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        text: () => Promise.resolve('Not Found'),
      });

      await expect(client.getProject('invalid-id')).rejects.toThrow(NotFoundError);
    });

    it('should not retry on 404', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404,
        text: () => Promise.resolve('Not Found'),
      });

      await expect(client.getProject('invalid-id')).rejects.toThrow();

      expect(mockFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe('HTTP 429 - Rate Limit Error', () => {
    it('should throw RateLimitError on 429', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 429,
        headers: new Map([['Retry-After', '60']]),
        text: () => Promise.resolve('Rate Limited'),
      });

      // Mock Headers.get method
      mockFetch.mockResolvedValue({
        ok: false,
        status: 429,
        headers: {
          get: (name: string) => name === 'Retry-After' ? '60' : null,
        },
        text: () => Promise.resolve('Rate Limited'),
      });

      await expect(client.listWorkspaces()).rejects.toThrow(RateLimitError);
    });
  });

  describe('HTTP 500 - Server Error', () => {
    it('should throw PlaneAPIError on 500', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        text: () => Promise.resolve('Internal Server Error'),
      });

      await expect(client.listWorkspaces()).rejects.toThrow(PlaneAPIError);
    });

    it('should retry on 500 errors', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        status: 500,
        text: () => Promise.resolve('Internal Server Error'),
      });

      await expect(client.listWorkspaces()).rejects.toThrow();

      // Should retry up to maxRetries
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Network Errors', () => {
    it('should retry on network errors', async () => {
      mockFetch
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ results: [] }),
        });

      const result = await client.listWorkspaces();

      expect(result).toEqual({ results: [] });
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('should fail after max retries on persistent network errors', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      await expect(client.listWorkspaces()).rejects.toThrow('Network error');

      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });
});
