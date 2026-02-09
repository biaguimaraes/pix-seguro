'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  CreditCard,
  QrCode,
  Send,
  User,
  Phone,
  Mail,
  Building,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useProcessTransaction } from '@/hooks/use-transactions';

const pixSchema = z.object({
  keyType: z.enum(['cpf', 'cnpj', 'email', 'phone', 'random']),
  pixKey: z.string().min(1, 'Chave PIX é obrigatória'),
  amount: z.number().min(0.01, 'Valor deve ser maior que R$ 0,01'),
  description: z.string().optional(),
  recipientName: z.string().optional(),
});

type PixFormData = z.infer<typeof pixSchema>;

export default function SendPixPage() {
  const [step, setStep] = React.useState<'form' | 'confirm' | 'success'>(
    'form'
  );
  const [transactionData, setTransactionData] =
    React.useState<PixFormData | null>(null);

  const processTransaction = useProcessTransaction();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid },
  } = useForm<PixFormData>({
    resolver: zodResolver(pixSchema),
    mode: 'onChange',
  });

  const keyType = watch('keyType');
  const amount = watch('amount');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getKeyPlaceholder = (type: string) => {
    switch (type) {
      case 'cpf':
        return '000.000.000-00';
      case 'cnpj':
        return '00.000.000/0000-00';
      case 'email':
        return 'usuario@email.com';
      case 'phone':
        return '(11) 99999-9999';
      case 'random':
        return 'Chave aleatória';
      default:
        return 'Digite a chave PIX';
    }
  };

  const onSubmit = (data: PixFormData) => {
    setTransactionData(data);
    setStep('confirm');
  };

  const confirmTransaction = async () => {
    if (!transactionData) return;

    try {
      await processTransaction.mutateAsync({
        senderId: 'current-user', // Seria obtido do contexto de autenticação
        recipientId: transactionData.pixKey,
        amount: transactionData.amount,
        description: transactionData.description,
        pixKey: transactionData.pixKey,
      });
      setStep('success');
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Erro ao processar transação:', error);
      }
    }
  };

  const resetForm = () => {
    setStep('form');
    setTransactionData(null);
  };

  if (step === 'success') {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="text-center">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600" />
            <h1 className="text-2xl font-bold text-green-600">
              PIX Enviado com Sucesso!
            </h1>
            <p className="mt-2 text-gray-600">
              Sua transferência foi processada e enviada para{' '}
              {transactionData?.pixKey}
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor:</span>
                  <span className="text-lg font-semibold">
                    {formatCurrency(transactionData?.amount || 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Destinatário:</span>
                  <span className="font-medium">{transactionData?.pixKey}</span>
                </div>
                {transactionData?.description && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Descrição:</span>
                    <span className="font-medium">
                      {transactionData.description}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Data/Hora:</span>
                  <span className="font-medium">
                    {new Date().toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button onClick={resetForm} className="flex-1">
              Fazer Novo PIX
            </Button>
            <Button variant="outline" className="flex-1">
              Ver Comprovante
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (step === 'confirm') {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Confirmar PIX</h1>
            <p className="mt-2 text-gray-600">
              Revise os dados antes de confirmar a transferência
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-yellow-600" />
                <span>Dados da Transferência</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Valor:</span>
                <span className="text-xl font-semibold text-red-600">
                  {formatCurrency(transactionData?.amount || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Chave PIX:</span>
                <span className="font-medium">{transactionData?.pixKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tipo de Chave:</span>
                <Badge variant="outline">
                  {transactionData?.keyType?.toUpperCase()}
                </Badge>
              </div>
              {transactionData?.description && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Descrição:</span>
                  <span className="font-medium">
                    {transactionData.description}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button
              variant="outline"
              onClick={() => setStep('form')}
              className="flex-1"
            >
              Voltar
            </Button>
            <Button
              onClick={confirmTransaction}
              className="flex-1 bg-red-600 hover:bg-red-700"
              disabled={processTransaction.isPending}
            >
              {processTransaction.isPending
                ? 'Processando...'
                : 'Confirmar PIX'}
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Enviar PIX</h1>
          <p className="mt-2 text-gray-600">
            Transfira dinheiro de forma rápida e segura
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>Dados do Destinatário</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="keyType">Tipo de Chave PIX</Label>
                <Select
                  onValueChange={value => setValue('keyType', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo de chave" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cpf">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>CPF</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="cnpj">
                      <div className="flex items-center space-x-2">
                        <Building className="h-4 w-4" />
                        <span>CNPJ</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="email">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4" />
                        <span>E-mail</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="phone">
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4" />
                        <span>Telefone</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="random">
                      <div className="flex items-center space-x-2">
                        <QrCode className="h-4 w-4" />
                        <span>Chave Aleatória</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="pixKey">Chave PIX</Label>
                <Input
                  id="pixKey"
                  placeholder={getKeyPlaceholder(keyType)}
                  {...register('pixKey')}
                  className={errors.pixKey ? 'border-red-500' : ''}
                />
                {errors.pixKey && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.pixKey.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Valor e Descrição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0,00"
                  {...register('amount', { valueAsNumber: true })}
                  className={errors.amount ? 'border-red-500' : ''}
                />
                {errors.amount && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.amount.message}
                  </p>
                )}
                {amount > 0 && (
                  <p className="mt-1 text-sm text-gray-600">
                    Valor: {formatCurrency(amount)}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="description">Descrição (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Digite uma descrição para a transferência"
                  {...register('description')}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700"
            disabled={!isValid}
          >
            <Send className="mr-2 h-4 w-4" />
            Continuar
          </Button>
        </form>
      </div>
    </MainLayout>
  );
}
