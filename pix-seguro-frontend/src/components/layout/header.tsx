'use client';

import React from 'react';
import { useSession, signOut } from 'next-auth/react';
import {
  Shield,
  Bell,
  User,
  Settings,
  LogOut,
  Menu,
  CreditCard,
  Clock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface HeaderProps {
  onMenuClick?: () => void;
  user?: {
    name: string;
    email: string;
    avatar?: string;
    accountNumber?: string;
    balance?: number;
  };
}

export function Header({ onMenuClick, user }: HeaderProps) {
  const { data: session } = useSession();
  const [notifications] = React.useState(3);

  const defaultUser = {
    name: 'Beatriz Guimarães',
    email: 'beatriz.guimaraes@email.com',
    accountNumber: '12345-6',
    balance: 2500.75,
    avatar: undefined,
  };

  // Usar dados da sessão se disponível, senão usar props ou default
  const currentUser = session?.user
    ? {
        name: session.user.name ?? 'Usuário',
        email: session.user.email ?? '',
        accountNumber: session.user.accountNumber ?? '00000-0',
        balance: session.user.balance ?? 0,
        avatar: session.user.image ?? undefined,
      }
    : (user ?? defaultUser);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/signin' });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const getCurrentTime = () => {
    return new Intl.DateTimeFormat('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date());
  };

  return (
    <header className="banking-header sticky top-0 z-50 w-full">
      <div className="container flex h-16 items-center px-4">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="mr-2 md:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>

        {/* Bradesco Logo and Branding */}
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white shadow-md">
            <Shield className="h-6 w-6" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-red-600">PIX Seguro</h1>
            <p className="text-xs text-gray-600">
              Internet Banking • Prevenção a Fraudes
            </p>
          </div>
        </div>

        {/* Account Info - Desktop */}
        <div className="ml-8 hidden items-center space-x-6 lg:flex">
          <div className="flex items-center space-x-2 text-sm">
            <CreditCard className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">Conta:</span>
            <span className="font-medium">{currentUser.accountNumber}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-gray-600">Saldo:</span>
            <span className="font-semibold text-green-600">
              {formatCurrency(currentUser.balance ?? 0)}
            </span>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Right side actions */}
        <div className="flex items-center space-x-4">
          {/* Current Time */}
          <div className="hidden items-center space-x-1 text-sm text-gray-600 md:flex">
            <Clock className="h-4 w-4" />
            <span>{getCurrentTime()}</span>
          </div>

          {/* Security Status */}
          <div className="hidden items-center space-x-1 md:flex">
            <Shield className="h-4 w-4 text-green-600" />
            <span className="text-xs font-medium text-green-600">Seguro</span>
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <Badge
              variant="destructive"
              className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 text-xs"
            >
              {notifications}
            </Badge>
            <span className="sr-only">Notificações</span>
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage
                    src={currentUser.avatar}
                    alt={currentUser.name}
                  />
                  <AvatarFallback className="bg-red-100 text-red-600">
                    {currentUser.name
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {currentUser.name}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {currentUser.email}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t pt-2">
                    <span className="text-xs text-gray-500">
                      Conta: {currentUser.accountNumber}
                    </span>
                    <span className="text-xs font-medium text-green-600">
                      {formatCurrency(currentUser.balance ?? 0)}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>Meus Dados</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Shield className="mr-2 h-4 w-4" />
                <span>Segurança</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>Configurações</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={handleSignOut}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sair do Sistema</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
