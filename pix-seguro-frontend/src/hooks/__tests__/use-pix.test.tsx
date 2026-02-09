import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import {
  useUserPixKeys,
  useUserPixTransactions,
  useProcessPixTransaction,
  useValidatePixKey,
  useParseQRCode,
  useGeneratePixQRCode,
} from '../use-pix';

// Create a wrapper for React Query
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

  const TestWrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  TestWrapper.displayName = 'TestWrapper';

  return TestWrapper;
};

describe('usePix hooks', () => {
  describe('useUserPixKeys', () => {
    it('returns user PIX keys', async () => {
      const { result } = renderHook(() => useUserPixKeys(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0]).toMatchObject({
        type: 'cpf',
        value: '123.456.789-00',
        isActive: true,
      });
      expect(result.current.data?.[1]).toMatchObject({
        type: 'email',
        value: 'test@example.com',
        isActive: true,
      });
    });
  });

  describe('useUserPixTransactions', () => {
    it('returns user PIX transactions', async () => {
      const { result } = renderHook(() => useUserPixTransactions(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toHaveLength(2);
      expect(result.current.data?.[0]).toMatchObject({
        amount: 150.0,
        description: 'Pagamento de serviços',
        status: 'completed',
        riskLevel: 'low',
      });
    });
  });

  describe('useProcessPixTransaction', () => {
    it('processes PIX transaction successfully', async () => {
      const { result } = renderHook(() => useProcessPixTransaction(), {
        wrapper: createWrapper(),
      });

      const transactionData = {
        senderId: '1',
        recipientId: '2',
        amount: 100,
        description: 'Test payment',
        pixKey: 'test@example.com',
      };

      result.current.mutate(transactionData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toMatchObject({
        senderId: '1',
        recipientId: '2',
        amount: 100,
        description: 'Test payment',
        pixKey: 'test@example.com',
        status: 'completed',
      });
    });

    it('handles invalid transaction data', async () => {
      const { result } = renderHook(() => useProcessPixTransaction(), {
        wrapper: createWrapper(),
      });

      const invalidData = {
        senderId: '1',
        recipientId: '2',
        amount: 0, // Invalid amount
        pixKey: '',
      };

      result.current.mutate(invalidData);

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error?.message).toBe(
        'Dados inválidos para a transação PIX'
      );
    });
  });

  describe('useValidatePixKey', () => {
    it('validates email PIX key', async () => {
      const { result } = renderHook(() => useValidatePixKey(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('test@example.com');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        isValid: true,
        recipientName: 'Beatriz Guimarães',
        keyType: 'email',
      });
    });

    it('validates CPF PIX key', async () => {
      const { result } = renderHook(() => useValidatePixKey(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('123.456.789-00');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        isValid: true,
        recipientName: 'Maria Santos',
        keyType: 'cpf',
      });
    });

    it('validates phone PIX key', async () => {
      const { result } = renderHook(() => useValidatePixKey(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('(11) 99999-9999');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        isValid: true,
        recipientName: 'Pedro Costa',
        keyType: 'phone',
      });
    });

    it('returns invalid for malformed PIX key', async () => {
      const { result } = renderHook(() => useValidatePixKey(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('invalid-key');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        isValid: false,
      });
    });
  });

  describe('useParseQRCode', () => {
    it('parses PIX QR code data', async () => {
      const { result } = renderHook(() => useParseQRCode(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('00020126br.gov.bcb.pix');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        pixKey: 'beatriz.guimaraes@email.com',
        amount: 150.0,
        description: 'Pagamento via QR Code',
        recipientName: 'Beatriz Guimarães',
      });
    });

    it('parses simple PIX key', async () => {
      const { result } = renderHook(() => useParseQRCode(), {
        wrapper: createWrapper(),
      });

      result.current.mutate('test@example.com');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({
        pixKey: 'test@example.com',
        recipientName: 'Destinatário',
      });
    });
  });

  describe('useGeneratePixQRCode', () => {
    it('generates PIX QR code payload', async () => {
      const { result } = renderHook(() => useGeneratePixQRCode(), {
        wrapper: createWrapper(),
      });

      const data = {
        pixKey: 'test@example.com',
        amount: 100,
        description: 'Test payment',
        recipientName: 'Test User',
      };

      result.current.mutate(data);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toContain('00020126');
      expect(result.current.data).toContain('test@example.com');
    });

    it('generates QR code without amount', async () => {
      const { result } = renderHook(() => useGeneratePixQRCode(), {
        wrapper: createWrapper(),
      });

      const data = {
        pixKey: 'test@example.com',
        recipientName: 'Test User',
      };

      result.current.mutate(data);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toContain('00020126');
      expect(result.current.data).toContain('test@example.com');
    });
  });
});
