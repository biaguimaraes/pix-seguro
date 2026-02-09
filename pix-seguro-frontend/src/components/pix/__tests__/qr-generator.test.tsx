import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QRGenerator } from '../qr-generator';

// Mock QRCode library
jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,mock-qr-code'),
}));

// Mock clipboard API
const mockClipboard = {
  writeText: jest.fn().mockResolvedValue(undefined),
};

Object.defineProperty(global.navigator, 'clipboard', {
  value: mockClipboard,
  writable: true,
});

describe('QRGenerator', () => {
  const defaultProps = {
    pixKey: 'test@example.com',
    amount: 100,
    description: 'Test payment',
    recipientName: 'Test User',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders QR generator with PIX information', async () => {
    render(<QRGenerator {...defaultProps} />);

    expect(screen.getByText('QR Code PIX')).toBeInTheDocument();
    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('R$ 100,00')).toBeInTheDocument();
    expect(screen.getByText('Test payment')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();

    // Wait for QR code to be generated
    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });
  });

  it('generates QR code without amount when not provided', async () => {
    const propsWithoutAmount = {
      pixKey: 'test@example.com',
      recipientName: 'Test User',
    };

    render(<QRGenerator {...propsWithoutAmount} />);

    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Test User')).toBeInTheDocument();
    expect(screen.queryByText('R$')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });
  });

  it('copies PIX code to clipboard when copy button is clicked', async () => {
    const user = userEvent.setup();
    render(<QRGenerator {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });

    const copyButton = screen.getByText('Copiar');
    await user.click(copyButton);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    expect(screen.getByText('Copiado!')).toBeInTheDocument();

    // Check if button text reverts back after timeout
    await waitFor(
      () => {
        expect(screen.getByText('Copiar')).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('downloads QR code when download button is clicked', async () => {
    const user = userEvent.setup();

    // Mock createElement and click
    const mockLink = {
      click: jest.fn(),
      download: '',
      href: '',
    };
    jest.spyOn(document, 'createElement').mockReturnValue(mockLink as any);

    render(<QRGenerator {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });

    const downloadButton = screen.getByText('Baixar');
    await user.click(downloadButton);

    expect(document.createElement).toHaveBeenCalledWith('a');
    expect(mockLink.click).toHaveBeenCalled();
  });

  it('shares QR code when share button is clicked', async () => {
    const user = userEvent.setup();

    // Mock navigator.share
    const mockShare = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', {
      value: mockShare,
      writable: true,
    });

    render(<QRGenerator {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });

    const shareButton = screen.getByText('Compartilhar');
    await user.click(shareButton);

    expect(mockShare).toHaveBeenCalledWith({
      title: 'QR Code PIX',
      text: 'Código PIX para pagamento de R$ 100,00',
      url: expect.any(String),
    });
  });

  it('falls back to copy when share is not available', async () => {
    const user = userEvent.setup();

    // Remove navigator.share
    Object.defineProperty(navigator, 'share', {
      value: undefined,
      writable: true,
    });

    render(<QRGenerator {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });

    const shareButton = screen.getByText('Compartilhar');
    await user.click(shareButton);

    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('calls onGenerate callback when QR code is generated', async () => {
    const onGenerate = jest.fn();
    render(<QRGenerator {...defaultProps} onGenerate={onGenerate} />);

    await waitFor(() => {
      expect(onGenerate).toHaveBeenCalledWith(expect.any(String));
    });
  });

  it('shows loading state while generating QR code', () => {
    render(<QRGenerator {...defaultProps} />);

    expect(screen.getByText('Gerando QR Code...')).toBeInTheDocument();
  });

  it('displays instructions for using the QR code', async () => {
    render(<QRGenerator {...defaultProps} />);

    expect(screen.getByText('Como usar:')).toBeInTheDocument();
    expect(
      screen.getByText('• Mostre o QR Code para quem vai pagar')
    ).toBeInTheDocument();
    expect(
      screen.getByText('• Ou compartilhe o código PIX por mensagem')
    ).toBeInTheDocument();
    expect(
      screen.getByText('• O pagamento será processado instantaneamente')
    ).toBeInTheDocument();
    expect(screen.getByText('• Valor fixo: R$ 100,00')).toBeInTheDocument();
  });

  it('allows manual selection of PIX code text', async () => {
    const user = userEvent.setup();
    render(<QRGenerator {...defaultProps} />);

    await waitFor(() => {
      expect(screen.getByAltText('QR Code PIX')).toBeInTheDocument();
    });

    const textarea = screen.getByDisplayValue(/00020126/);
    await user.click(textarea);

    // Verify textarea is focused and text can be selected
    expect(textarea).toHaveFocus();
  });
});
