import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { transactionService } from '@/lib/api/services';

export interface PixTransactionRequest {
  senderId: string;
  recipientId: string;
  amount: number;
  description?: string;
  pixKey: string;
  keyType?: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random';
}

export interface PixKey {
  id: string;
  type: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random';
  value: string;
  isActive: boolean;
  createdAt: string;
}

export interface PixTransaction {
  id: string;
  senderId: string;
  recipientId: string;
  amount: number;
  description?: string;
  pixKey: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  riskLevel: 'low' | 'medium' | 'high';
  createdAt: string;
  completedAt?: string;
}

// Query keys
export const pixKeys = {
  all: ['pix'] as const,
  transactions: () => [...pixKeys.all, 'transactions'] as const,
  userTransactions: (userId: string) =>
    [...pixKeys.transactions(), 'user', userId] as const,
  keys: () => [...pixKeys.all, 'keys'] as const,
  userKeys: (userId: string) => [...pixKeys.keys(), 'user', userId] as const,
  qrCode: (data: string) => [...pixKeys.all, 'qrcode', data] as const,
};

// Get user PIX keys
export function useUserPixKeys() {
  const { data: session } = useSession();

  return useQuery({
    queryKey: pixKeys.userKeys(session?.user?.id || ''),
    queryFn: async (): Promise<PixKey[]> => {
      // Mock data - em produção seria uma chamada real para a API
      return [
        {
          id: '1',
          type: 'cpf',
          value: session?.user?.cpf || '123.456.789-00',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          type: 'email',
          value: session?.user?.email || 'usuario@email.com',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ];
    },
    enabled: !!session?.user?.id,
  });
}

// Get user PIX transactions
export function useUserPixTransactions() {
  const { data: session } = useSession();

  return useQuery({
    queryKey: pixKeys.userTransactions(session?.user?.id || ''),
    queryFn: async (): Promise<PixTransaction[]> => {
      // Mock data - em produção seria uma chamada real para a API
      return [
        {
          id: '1',
          senderId: session?.user?.id || '1',
          recipientId: '2',
          amount: 150.0,
          description: 'Pagamento de serviços',
          pixKey: 'beatriz.guimaraes@email.com',
          status: 'completed',
          riskLevel: 'low',
          createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
          completedAt: new Date(Date.now() - 86400000 + 5000).toISOString(),
        },
        {
          id: '2',
          senderId: '3',
          recipientId: session?.user?.id || '1',
          amount: 75.5,
          description: 'Transferência',
          pixKey: session?.user?.cpf || '123.456.789-00',
          status: 'completed',
          riskLevel: 'low',
          createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          completedAt: new Date(Date.now() - 172800000 + 3000).toISOString(),
        },
      ];
    },
    enabled: !!session?.user?.id,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

// Process PIX transaction
export function useProcessPixTransaction() {
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  return useMutation({
    mutationFn: async (
      data: PixTransactionRequest
    ): Promise<PixTransaction> => {
      // Validar dados
      if (!data.pixKey || !data.amount || data.amount <= 0) {
        throw new Error('Dados inválidos para a transação PIX');
      }

      // Simular processamento - em produção seria uma chamada real para a API
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simular resposta da API
      const transaction: PixTransaction = {
        id: Math.random().toString(36).substr(2, 9),
        senderId: data.senderId,
        recipientId: data.recipientId,
        amount: data.amount,
        description: data.description,
        pixKey: data.pixKey,
        status: 'completed',
        riskLevel: data.amount > 1000 ? 'medium' : 'low',
        createdAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      return transaction;
    },
    onSuccess: () => {
      // Invalidate and refetch PIX transactions
      if (session?.user?.id) {
        queryClient.invalidateQueries({
          queryKey: pixKeys.userTransactions(session.user.id),
        });
      }
      queryClient.invalidateQueries({ queryKey: pixKeys.transactions() });
    },
    onError: error => {
      console.error('Erro ao processar transação PIX:', error);
    },
  });
}

// Validate PIX key
export function useValidatePixKey() {
  return useMutation({
    mutationFn: async (
      pixKey: string
    ): Promise<{
      isValid: boolean;
      recipientName?: string;
      keyType?: string;
    }> => {
      // Simular validação - em produção seria uma chamada real para a API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Validação básica
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
      const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/;

      if (emailRegex.test(pixKey)) {
        return {
          isValid: true,
          recipientName: 'Beatriz Guimarães',
          keyType: 'email',
        };
      } else if (cpfRegex.test(pixKey)) {
        return {
          isValid: true,
          recipientName: 'Maria Santos',
          keyType: 'cpf',
        };
      } else if (phoneRegex.test(pixKey)) {
        return {
          isValid: true,
          recipientName: 'Pedro Costa',
          keyType: 'phone',
        };
      }

      return { isValid: false };
    },
  });
}

// Parse QR Code data
export function useParseQRCode() {
  return useMutation({
    mutationFn: async (
      qrData: string
    ): Promise<{
      pixKey: string;
      amount?: number;
      description?: string;
      recipientName?: string;
    }> => {
      // Simular parsing - em produção seria um parser real de QR Code PIX
      await new Promise(resolve => setTimeout(resolve, 500));

      // Exemplo de parsing simplificado
      if (qrData.includes('br.gov.bcb.pix') || qrData.startsWith('00020126')) {
        return {
          pixKey: 'beatriz.guimaraes@email.com',
          amount: 150.0,
          description: 'Pagamento via QR Code',
          recipientName: 'Beatriz Guimarães',
        };
      }

      // Se for uma chave PIX simples
      return {
        pixKey: qrData,
        recipientName: 'Destinatário',
      };
    },
  });
}

// Generate PIX QR Code
export function useGeneratePixQRCode() {
  return useMutation({
    mutationFn: async (data: {
      pixKey: string;
      amount?: number;
      description?: string;
      recipientName?: string;
    }): Promise<string> => {
      // Simular geração - em produção seria uma chamada real para a API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Retornar payload PIX simplificado
      const payload = `00020126${data.pixKey}${data.amount ? `54${data.amount.toFixed(2).padStart(13, '0')}` : ''}${data.description ? `62${data.description.length.toString().padStart(2, '0')}${data.description}` : ''}6304`;

      return payload;
    },
  });
}
