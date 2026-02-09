'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  QrCode,
  Camera,
  AlertTriangle,
  CheckCircle,
  Copy,
  CreditCard,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { QRScanner } from '@/components/pix/qr-scanner';

interface QRCodeData {
  pixKey: string;
  amount?: number;
  description?: string;
  recipientName?: string;
  timestamp: string;
}

export default function QRCodePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<'scan' | 'read'>('scan');
  const [isScanning, setIsScanning] = React.useState(false);
  const [qrCodeData, setQrCodeData] = React.useState<QRCodeData | null>(null);
  const [manualCode, setManualCode] = React.useState('');
  const [error, setError] = React.useState('');

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const handleScan = (data: string) => {
    setIsScanning(false);
    setError('');

    // Processar dados do QR Code PIX
    processPixData(data);
  };

  const handleScanError = (errorMessage: string) => {
    setError(errorMessage);
    setIsScanning(false);
  };

  const processPixData = (pixData: string) => {
    try {
      // Aqui você processaria os dados do PIX
      // Por enquanto, vamos simular o processamento
      console.log('Dados PIX processados:', pixData);

      // Simular extração de dados do QR Code
      const mockData: QRCodeData = {
        pixKey: 'beatriz.guimaraes@email.com',
        amount: 150.0,
        description: 'Pagamento de serviços',
        recipientName: 'Beatriz Guimarães',
        timestamp: new Date().toISOString(),
      };

      setQrCodeData(mockData);
    } catch (error) {
      setError('Erro ao processar dados do QR Code PIX');
    }
  };

  const startScanning = () => {
    setIsScanning(true);
    setError('');
  };

  const stopScanning = () => {
    setIsScanning(false);
  };

  const processManualCode = () => {
    if (!manualCode.trim()) {
      setError('Digite o código PIX');
      return;
    }

    // Simula o processamento de um código PIX manual
    try {
      const mockData: QRCodeData = {
        pixKey: 'maria.santos@email.com',
        amount: 75.5,
        description: 'Transferência via código',
        recipientName: 'Maria Santos',
        timestamp: new Date().toISOString(),
      };

      setQrCodeData(mockData);
      setError('');
    } catch {
      setError('Código PIX inválido');
    }
  };

  const uploadQRImage = () => {
    // Simula o upload de uma imagem de QR Code
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = e => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // Simula o processamento da imagem
        setTimeout(() => {
          const mockData: QRCodeData = {
            pixKey: '123.456.789-00',
            amount: 200.0,
            description: 'Pagamento via imagem',
            recipientName: 'Pedro Costa',
            timestamp: new Date().toISOString(),
          };

          setQrCodeData(mockData);
        }, 2000);
      }
    };
    input.click();
  };

  const copyPixKey = async () => {
    if (qrCodeData?.pixKey) {
      await navigator.clipboard.writeText(qrCodeData.pixKey);
    }
  };

  const resetScanner = () => {
    setQrCodeData(null);
    setManualCode('');
    setError('');
    setIsScanning(false);
  };

  const proceedToPayment = () => {
    // Redireciona para a página de envio com os dados preenchidos
    if (qrCodeData) {
      const params = new URLSearchParams({
        pixKey: qrCodeData.pixKey,
        amount: qrCodeData.amount?.toString() ?? '',
        description: qrCodeData.description ?? '',
        recipientName: qrCodeData.recipientName ?? '',
      });

      window.location.href = `/pix/send?${params.toString()}`;
    }
  };

  if (qrCodeData) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="text-center">
            <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-600" />
            <h1 className="text-2xl font-bold">QR Code Lido com Sucesso!</h1>
            <p className="mt-2 text-gray-600">
              Dados da transferência identificados
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <QrCode className="h-5 w-5 text-green-600" />
                <span>Dados do PIX</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Destinatário:</span>
                <div className="text-right">
                  <p className="font-medium">{qrCodeData.recipientName}</p>
                  <p className="text-sm text-gray-500">{qrCodeData.pixKey}</p>
                </div>
              </div>

              {qrCodeData.amount && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Valor:</span>
                  <span className="text-xl font-semibold text-green-600">
                    {formatCurrency(qrCodeData.amount)}
                  </span>
                </div>
              )}

              {qrCodeData.description && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Descrição:</span>
                  <span className="font-medium">{qrCodeData.description}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-gray-600">Lido em:</span>
                <span className="font-medium">
                  {new Date(qrCodeData.timestamp).toLocaleString('pt-BR')}
                </span>
              </div>

              <div className="flex items-center space-x-2 rounded-lg bg-gray-50 p-3">
                <QrCode className="h-4 w-4 text-gray-500" />
                <span className="flex-1 font-mono text-sm">
                  {qrCodeData.pixKey}
                </span>
                <Button size="sm" variant="outline" onClick={copyPixKey}>
                  <Copy className="mr-1 h-3 w-3" />
                  Copiar
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button onClick={resetScanner} variant="outline" className="flex-1">
              Escanear Novo QR Code
            </Button>
            <Button
              onClick={proceedToPayment}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Pagar PIX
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
          <h1 className="text-2xl font-bold">Ler QR Code PIX</h1>
          <p className="mt-2 text-gray-600">
            Escaneie ou digite o código PIX para fazer um pagamento
          </p>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={value => setActiveTab(value as 'scan' | 'read')}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="scan" className="flex items-center space-x-2">
              <Camera className="h-4 w-4" />
              <span>Escanear</span>
            </TabsTrigger>
            <TabsTrigger value="read" className="flex items-center space-x-2">
              <QrCode className="h-4 w-4" />
              <span>Código Manual</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="space-y-6">
            {!isScanning ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Camera className="h-5 w-5 text-blue-600" />
                    <span>Scanner de Câmera</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-full bg-blue-100">
                      <QrCode className="h-16 w-16 text-blue-600" />
                    </div>
                    <p className="mb-4 text-gray-600">
                      Clique no botão abaixo para iniciar o scanner da câmera
                    </p>
                    <Button
                      onClick={startScanning}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Camera className="mr-2 h-4 w-4" />
                      Iniciar Scanner
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <QRScanner
                onScan={handleScan}
                onError={handleScanError}
                isActive={isScanning}
              />
            )}

            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-2 text-red-800">
                    <AlertTriangle className="h-4 w-4" />
                    <div>
                      <h4 className="font-medium">Erro no Scanner</h4>
                      <p className="text-sm">{error}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="read" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <QrCode className="h-5 w-5" />
                  <span>Código PIX Manual</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="manualCode">Cole o código PIX aqui</Label>
                  <textarea
                    id="manualCode"
                    value={manualCode}
                    onChange={e => setManualCode(e.target.value)}
                    placeholder="Cole aqui o código PIX copiado..."
                    className="h-32 w-full resize-none rounded-lg border border-gray-300 p-3 font-mono text-sm"
                  />
                  {error && (
                    <div className="mt-2 flex items-center space-x-2 text-red-600">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm">{error}</span>
                    </div>
                  )}
                </div>

                <Button
                  onClick={processManualCode}
                  className="w-full bg-green-600 hover:bg-green-700"
                  disabled={!manualCode.trim()}
                >
                  <QrCode className="mr-2 h-4 w-4" />
                  Processar Código PIX
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Como usar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-start space-x-2">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600">
                      1
                    </span>
                    <span>Copie o código PIX que você recebeu</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600">
                      2
                    </span>
                    <span>Cole o código no campo acima</span>
                  </div>
                  <div className="flex items-start space-x-2">
                    <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-medium text-blue-600">
                      3
                    </span>
                    <span>Clique em &quot;Processar Código PIX&quot;</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
