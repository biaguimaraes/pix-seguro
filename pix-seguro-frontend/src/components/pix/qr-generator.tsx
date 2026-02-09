'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Copy, Share2, CheckCircle, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface QRGeneratorProps {
  pixKey: string;
  amount?: number;
  description?: string;
  recipientName?: string;
  onGenerate?: (qrData: string) => void;
}

export function QRGenerator({
  pixKey,
  amount,
  description,
  recipientName,
  onGenerate,
}: QRGeneratorProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [qrData, setQrData] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (pixKey) {
      generateQRCode();
    }
  }, [pixKey, amount, description, recipientName]);

  const generatePixPayload = (): string => {
    // Gerar payload PIX simplificado
    // Em produção, isso seguiria o padrão EMV QR Code completo
    const payload = {
      version: '01',
      initMethod: '12',
      merchantAccount: {
        gui: 'br.gov.bcb.pix',
        key: pixKey,
        description: description || '',
      },
      merchantCategory: '0000',
      currency: '986', // BRL
      amount: amount ? amount.toFixed(2) : '',
      country: 'BR',
      merchantName: recipientName || 'PIX Seguro',
      merchantCity: 'SAO PAULO',
      crc: '0000', // Seria calculado em produção
    };

    // Formato simplificado para demonstração
    const pixString = `00020126${pixKey}${amount ? `54${amount.toFixed(2).padStart(13, '0')}` : ''}${description ? `62${description.length.toString().padStart(2, '0')}${description}` : ''}6304`;

    return pixString;
  };

  const generateQRCode = async () => {
    if (!pixKey) return;

    setIsGenerating(true);
    try {
      const pixPayload = generatePixPayload();
      setQrData(pixPayload);

      const qrCodeDataUrl = await QRCode.toDataURL(pixPayload, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      });

      setQrCodeUrl(qrCodeDataUrl);
      onGenerate?.(pixPayload);
    } catch (error) {
      console.error('Erro ao gerar QR Code:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(qrData);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Erro ao copiar:', error);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeUrl) return;

    const link = document.createElement('a');
    link.download = `pix-qrcode-${Date.now()}.png`;
    link.href = qrCodeUrl;
    link.click();
  };

  const shareQRCode = async () => {
    if (!qrData) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'QR Code PIX',
          text: `Código PIX para pagamento${amount ? ` de R$ ${amount.toFixed(2)}` : ''}`,
          url: qrData,
        });
      } else {
        // Fallback para navegadores que não suportam Web Share API
        copyToClipboard();
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
      copyToClipboard();
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <QrCode className="h-5 w-5 text-blue-600" />
          <span>QR Code PIX</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Informações do PIX */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <Label className="text-gray-600">Chave PIX:</Label>
              <p className="font-medium break-all">{pixKey}</p>
            </div>
            {amount && (
              <div>
                <Label className="text-gray-600">Valor:</Label>
                <p className="font-semibold text-green-600">
                  {formatCurrency(amount)}
                </p>
              </div>
            )}
          </div>

          {recipientName && (
            <div>
              <Label className="text-gray-600">Destinatário:</Label>
              <p className="font-medium">{recipientName}</p>
            </div>
          )}

          {description && (
            <div>
              <Label className="text-gray-600">Descrição:</Label>
              <p className="text-sm">{description}</p>
            </div>
          )}
        </div>

        {/* QR Code */}
        <div className="flex justify-center">
          {isGenerating ? (
            <div className="flex h-[300px] w-[300px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
              <div className="text-center">
                <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                <p className="text-sm text-gray-600">Gerando QR Code...</p>
              </div>
            </div>
          ) : qrCodeUrl ? (
            <div className="rounded-lg border-2 border-gray-200 bg-white p-4">
              <img
                src={qrCodeUrl}
                alt="QR Code PIX"
                className="h-[300px] w-[300px]"
              />
            </div>
          ) : (
            <div className="flex h-[300px] w-[300px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50">
              <div className="text-center text-gray-500">
                <QrCode className="mx-auto mb-2 h-12 w-12" />
                <p>QR Code será gerado automaticamente</p>
              </div>
            </div>
          )}
        </div>

        {/* Ações */}
        {qrCodeUrl && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={copyToClipboard}
                className="flex items-center space-x-1"
              >
                {copied ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copied ? 'Copiado!' : 'Copiar'}</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={downloadQRCode}
                className="flex items-center space-x-1"
              >
                <Download className="h-4 w-4" />
                <span>Baixar</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={shareQRCode}
                className="flex items-center space-x-1"
              >
                <Share2 className="h-4 w-4" />
                <span>Compartilhar</span>
              </Button>
            </div>

            {/* Código PIX para cópia manual */}
            <div>
              <Label htmlFor="pixCode" className="text-sm text-gray-600">
                Código PIX (Copia e Cola):
              </Label>
              <Textarea
                id="pixCode"
                value={qrData}
                readOnly
                className="mt-1 font-mono text-xs"
                rows={3}
                onClick={e => e.currentTarget.select()}
              />
            </div>
          </div>
        )}

        {/* Instruções */}
        <div className="rounded-lg bg-blue-50 p-4 text-sm">
          <h4 className="mb-2 font-medium text-blue-900">Como usar:</h4>
          <ul className="space-y-1 text-blue-800">
            <li>• Mostre o QR Code para quem vai pagar</li>
            <li>• Ou compartilhe o código PIX por mensagem</li>
            <li>• O pagamento será processado instantaneamente</li>
            {amount && <li>• Valor fixo: {formatCurrency(amount)}</li>}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
