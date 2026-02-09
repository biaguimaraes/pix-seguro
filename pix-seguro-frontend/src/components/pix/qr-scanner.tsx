'use client';

import React, { useRef, useEffect, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/library';
import {
  Camera,
  CameraOff,
  RotateCcw,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';

interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
  isActive?: boolean;
}

export function QRScanner({
  onScan,
  onError,
  isActive = true,
}: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string>('');
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);

  useEffect(() => {
    if (isActive) {
      initializeScanner();
    } else {
      stopScanning();
    }

    return () => {
      stopScanning();
    };
  }, [isActive]);

  const initializeScanner = async () => {
    try {
      // Solicitar permissão para câmera
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach(track => track.stop()); // Parar o stream temporário
      setHasPermission(true);

      // Listar dispositivos de vídeo
      const videoDevices = await navigator.mediaDevices.enumerateDevices();
      const cameras = videoDevices.filter(
        device => device.kind === 'videoinput'
      );
      setDevices(cameras);

      if (cameras.length > 0) {
        setCurrentDeviceId(cameras[0].deviceId);
      }

      setError(null);
    } catch (err) {
      setHasPermission(false);
      setError('Não foi possível acessar a câmera. Verifique as permissões.');
      onError?.('Erro ao acessar câmera');
    }
  };

  const startScanning = async () => {
    if (!videoRef.current || !hasPermission) return;

    try {
      setIsScanning(true);
      setError(null);

      const codeReader = new BrowserMultiFormatReader();
      codeReaderRef.current = codeReader;

      const constraints = {
        video: {
          deviceId: currentDeviceId ? { exact: currentDeviceId } : undefined,
          facingMode: 'environment', // Câmera traseira preferencialmente
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
      };

      await codeReader.decodeFromConstraints(
        constraints,
        videoRef.current,
        (result, error) => {
          if (result) {
            const scannedText = result.getText();
            console.log('QR Code detectado:', scannedText);

            // Validar se é um código PIX válido
            if (isValidPixCode(scannedText)) {
              onScan(scannedText);
              stopScanning();
            } else {
              setError(
                'QR Code inválido. Certifique-se de que é um código PIX.'
              );
            }
          }

          if (error && error.name !== 'NotFoundException') {
            console.error('Erro no scanner:', error);
          }
        }
      );
    } catch (err) {
      console.error('Erro ao iniciar scanner:', err);
      setError('Erro ao iniciar o scanner. Tente novamente.');
      setIsScanning(false);
      onError?.('Erro ao iniciar scanner');
    }
  };

  const stopScanning = () => {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset();
      codeReaderRef.current = null;
    }
    setIsScanning(false);
  };

  const switchCamera = async () => {
    if (devices.length <= 1) return;

    const currentIndex = devices.findIndex(
      device => device.deviceId === currentDeviceId
    );
    const nextIndex = (currentIndex + 1) % devices.length;
    const nextDevice = devices[nextIndex];

    setCurrentDeviceId(nextDevice.deviceId);

    if (isScanning) {
      stopScanning();
      setTimeout(() => startScanning(), 500);
    }
  };

  const isValidPixCode = (code: string): boolean => {
    // Validação básica para códigos PIX
    // PIX QR codes geralmente começam com "00020126" ou contêm "br.gov.bcb.pix"
    return (
      code.includes('br.gov.bcb.pix') ||
      code.startsWith('00020126') ||
      code.includes('pix.bcb.gov.br') ||
      // Validação para chaves PIX simples
      /^[\w\.-]+@[\w\.-]+\.\w+$/.test(code) || // Email
      /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/.test(code) || // Telefone
      /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(code) || // CPF
      /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(code) // CNPJ
    );
  };

  if (hasPermission === false) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CameraOff className="h-5 w-5 text-red-600" />
            <span>Câmera Não Disponível</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <div className="text-red-800">
              <p>Não foi possível acessar a câmera.</p>
              <p className="mt-1 text-sm">
                Verifique se você concedeu permissão para usar a câmera e tente
                novamente.
              </p>
            </div>
          </Alert>
          <Button onClick={initializeScanner} className="mt-4 w-full">
            Tentar Novamente
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Camera className="h-5 w-5 text-blue-600" />
            <span>Scanner QR Code PIX</span>
          </div>
          {devices.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              onClick={switchCamera}
              disabled={isScanning}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <div className="text-red-800">{error}</div>
          </Alert>
        )}

        <div className="relative">
          <video
            ref={videoRef}
            className="w-full rounded-lg border-2 border-dashed border-gray-300 bg-gray-100"
            style={{ aspectRatio: '4/3' }}
            playsInline
            muted
          />

          {!isScanning && (
            <div className="bg-opacity-50 absolute inset-0 flex items-center justify-center rounded-lg bg-gray-900">
              <div className="text-center text-white">
                <Camera className="mx-auto mb-2 h-12 w-12" />
                <p>Clique em &quot;Iniciar Scanner&quot; para começar</p>
              </div>
            </div>
          )}

          {isScanning && (
            <div className="absolute inset-4 rounded-lg border-2 border-blue-500">
              <div className="absolute top-0 left-0 h-6 w-6 border-t-4 border-l-4 border-blue-500"></div>
              <div className="absolute top-0 right-0 h-6 w-6 border-t-4 border-r-4 border-blue-500"></div>
              <div className="absolute bottom-0 left-0 h-6 w-6 border-b-4 border-l-4 border-blue-500"></div>
              <div className="absolute right-0 bottom-0 h-6 w-6 border-r-4 border-b-4 border-blue-500"></div>
            </div>
          )}
        </div>

        <div className="flex space-x-2">
          {!isScanning ? (
            <Button
              onClick={startScanning}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              disabled={!hasPermission}
            >
              <Camera className="mr-2 h-4 w-4" />
              Iniciar Scanner
            </Button>
          ) : (
            <Button onClick={stopScanning} variant="outline" className="flex-1">
              <CameraOff className="mr-2 h-4 w-4" />
              Parar Scanner
            </Button>
          )}
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>Posicione o QR Code PIX dentro da área de captura</p>
          <p className="mt-1">O scanner detectará automaticamente o código</p>
        </div>
      </CardContent>
    </Card>
  );
}
