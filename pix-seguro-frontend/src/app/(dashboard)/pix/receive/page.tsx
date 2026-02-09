'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  QrCode,
  Copy,
  Download,
  Share,
  CreditCard,
  User,
  Phone,
  Mail,
  Building,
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
import { QRGenerator } from '@/components/pix/qr-generator';

const receivePixSchema = z.object({
  keyType: z.enum(['cpf', 'cnpj', 'email', 'phone', 'random']),
  pixKey: z.string().min(1, 'Chave PIX é obrigatória'),
  amount: z.number().min(0.01, 'Valor deve ser maior que R$ 0,01').optional(),
  description: z.string().optional(),
  recipientName: z.string().optional(),
});

type ReceivePixFormData = z.infer<typeof receivePixSchema>;

export default function ReceivePixPage() {
  const [qrCodeGenerated, setQrCodeGenerated] = React.useState(false);
  const [pixData, setPixData] = React.useState<ReceivePixFormData | null>(null);
  const [copiedCode, setCopiedCode] = React.useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ReceivePixFormData>({
    resolver: zodResolver(receivePixSchema),
    mode: 'onChange',
    defaultValues: {
      keyType: 'cpf',
      pixKey: '123.456.789-00', // Chave padrão do usuário
      recipientName: 'Beatriz Guimarães',
    },
  });

  const amount = watch('amount');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getKeyIcon = (type: string) => {
    switch (type) {
      case 'cpf':
        return <User className="h-4 w-4" />;
      case 'cnpj':
        return <Building className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'random':
        return <QrCode className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const onSubmit = (data: ReceivePixFormData) => {
    setPixData(data);
    setQrCodeGenerated(true);
  };

  const copyPixCode = async () => {
    // Simula a cópia do código PIX completo
    const pixCode = `PIX:${pixData?.pixKey}:${pixData?.amount ?? 0}:${pixData?.description ?? ''}`;
    await navigator.clipboard.writeText(pixCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const sharePixCode = async () => {
    if (navigator.share) {
      const shareText = pixData?.amount
        ? `Envie PIX para: ${pixData.pixKey} - Valor: ${formatCurrency(pixData.amount)}`
        : `Envie PIX para: ${pixData?.pixKey}`;

      await navigator.share({
        title: 'Chave PIX para Recebimento',
        text: shareText,
      });
    }
  };

  const resetForm = () => {
    setQrCodeGenerated(false);
    setPixData(null);
  };

  if (qrCodeGenerated && pixData) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="text-center">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600" />
            <h1 className="text-2xl font-bold">QR Code PIX Gerado!</h1>
            <p className="mt-2 text-gray-600">
              Compartilhe este código para receber pagamentos
            </p>
          </div>

          {/* QR Code Display */}
          <QRGenerator
            pixKey={pixData.pixKey}
            amount={pixData.amount}
            description={pixData.description}
            recipientName={pixData.recipientName}
            onGenerate={qrData => {
              console.log('QR Code gerado:', qrData);
            }}
          />

          {/* Transaction Details */}
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Recebimento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Beneficiário:</span>
                <span className="font-medium">
                  {pixData.recipientName ?? 'Beatriz Guimarães'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tipo de Chave:</span>
                <Badge
                  variant="outline"
                  className="flex items-center space-x-1"
                >
                  {getKeyIcon(pixData.keyType)}
                  <span>{pixData.keyType.toUpperCase()}</span>
                </Badge>
              </div>
              {pixData.amount && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Valor:</span>
                  <span className="text-lg font-semibold text-green-600">
                    {formatCurrency(pixData.amount)}
                  </span>
                </div>
              )}
              {pixData.description && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Descrição:</span>
                  <span className="font-medium">{pixData.description}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Gerado em:</span>
                <span className="font-medium">
                  {new Date().toLocaleString('pt-BR')}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-4">
            <Button
              variant="outline"
              onClick={copyPixCode}
              className="flex items-center space-x-2"
            >
              <Copy className="h-4 w-4" />
              <span>{copiedCode ? 'Copiado!' : 'Copiar Código'}</span>
            </Button>
            <Button
              variant="outline"
              onClick={sharePixCode}
              className="flex items-center space-x-2"
            >
              <Share className="h-4 w-4" />
              <span>Compartilhar</span>
            </Button>
          </div>

          <div className="flex space-x-4">
            <Button onClick={resetForm} variant="outline" className="flex-1">
              Gerar Novo QR Code
            </Button>
            <Button className="flex-1 bg-green-600 hover:bg-green-700">
              <Download className="mr-2 h-4 w-4" />
              Baixar QR Code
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
          <h1 className="text-2xl font-bold">Receber PIX</h1>
          <p className="mt-2 text-gray-600">
            Gere um QR Code ou compartilhe sua chave PIX para receber pagamentos
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="h-5 w-5" />
                <span>Suas Chaves PIX</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="keyType">Tipo de Chave PIX</Label>
                <Select
                  defaultValue="cpf"
                  onValueChange={value => setValue('keyType', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cpf">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>CPF</span>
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
                  {...register('pixKey')}
                  className={errors.pixKey ? 'border-red-500' : ''}
                  readOnly
                />
                {errors.pixKey && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.pixKey.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="recipientName">Nome do Beneficiário</Label>
                <Input
                  id="recipientName"
                  {...register('recipientName')}
                  readOnly
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Valor e Descrição (Opcional)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="amount">Valor (R$) - Opcional</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="Deixe em branco para valor livre"
                  {...register('amount', { valueAsNumber: true })}
                  className={errors.amount ? 'border-red-500' : ''}
                />
                {errors.amount && (
                  <p className="mt-1 text-sm text-red-500">
                    {errors.amount.message}
                  </p>
                )}
                {amount && amount > 0 && (
                  <p className="mt-1 text-sm text-gray-600">
                    Valor fixo: {formatCurrency(amount)}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="description">Descrição (opcional)</Label>
                <Textarea
                  id="description"
                  placeholder="Digite uma descrição para o pagamento"
                  {...register('description')}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700"
          >
            <QrCode className="mr-2 h-4 w-4" />
            Gerar QR Code PIX
          </Button>
        </form>
      </div>
    </MainLayout>
  );
}
