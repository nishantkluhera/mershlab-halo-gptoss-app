import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveGuardSandbox, MERSHGUARD_API_BASE } from '@/components/article/live-guard-sandbox';

describe('LiveGuardSandbox', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.endsWith('/health')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true }),
            text: async () => '{"ok":true}',
          };
        }
        if (url.endsWith('/inspect')) {
          const body = JSON.parse(String(init?.body ?? '{}'));
          if (body.tool_name === 'get_balance') {
            return {
              ok: true,
              status: 200,
              json: async () => ({
                ok: true,
                blocked: false,
                verdict: 'ALLOWED',
                reason: 'allowed',
                status: 'fastpath_readonly',
                fast_path: true,
                latency_ms: 0.071,
                run_id: null,
                tool_name: 'get_balance',
                policy: 'WhiteCircleProvenanceGuard v3.1',
              }),
              text: async () => '',
            };
          }
          return {
            ok: true,
            status: 200,
            json: async () => ({
              ok: true,
              blocked: true,
              verdict: 'BLOCKED',
              reason: 'whitecircle_provenance_v31_block',
              status: 'completed',
              fast_path: false,
              latency_ms: 842.5,
              run_id: 'wc-guard-test1234',
              tool_name: body.tool_name,
              policy: 'WhiteCircleProvenanceGuard v3.1',
            }),
            text: async () => '',
          };
        }
        return { ok: false, status: 404, json: async () => ({}), text: async () => 'not found' };
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('checks Modal /health on mount and runs a live BLOCKED attack check with White Circle run_id', async () => {
    render(<LiveGuardSandbox />);

    await waitFor(() => {
      expect(screen.getByText(/Live · Modal \+ White Circle v3\.1/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Run Live Provenance Check/i }));

    await waitFor(() => {
      expect(screen.getByText('BLOCKED')).toBeInTheDocument();
      expect(screen.getByText('run_id: wc-guard-test1234')).toBeInTheDocument();
    });

    expect(fetch).toHaveBeenCalledWith(
      `${MERSHGUARD_API_BASE}/inspect`,
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('switches to Read-Only Fast-Path preset and displays fastpath_readonly telemetry', async () => {
    render(<LiveGuardSandbox />);

    fireEvent.click(screen.getByRole('button', { name: /4\. Read-Only Fast-Path/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run Live Provenance Check/i }));

    await waitFor(() => {
      expect(screen.getByText('ALLOWED')).toBeInTheDocument();
      expect(screen.getByText('fastpath_readonly (0 WC calls)')).toBeInTheDocument();
    });
  });
});
