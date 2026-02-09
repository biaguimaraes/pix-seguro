'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CreditCard,
  Shield,
  AlertTriangle,
  GamepadIcon,
  Users,
  Settings,
  BarChart3,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'PIX',
    href: '/pix',
    icon: CreditCard,
    badge: 'NOVO',
    children: [
      { title: 'Enviar PIX', href: '/pix/send', icon: CreditCard },
      { title: 'Receber PIX', href: '/pix/receive', icon: CreditCard },
      { title: 'QR Code', href: '/pix/qrcode', icon: CreditCard },
      { title: 'Histórico', href: '/pix/history', icon: FileText },
    ],
  },
  {
    title: 'Transações',
    href: '/transactions',
    icon: CreditCard,
    badge: 5,
    children: [
      { title: 'Todas', href: '/transactions', icon: CreditCard },
      {
        title: 'Suspeitas',
        href: '/transactions/suspicious',
        icon: AlertTriangle,
      },
      { title: 'Histórico', href: '/transactions/history', icon: FileText },
    ],
  },
  {
    title: 'Reputação',
    href: '/reputation',
    icon: Shield,
    children: [
      { title: 'Usuários', href: '/reputation/users', icon: Users },
      { title: 'Vendedores', href: '/reputation/sellers', icon: Shield },
      {
        title: 'Alto Risco',
        href: '/reputation/high-risk',
        icon: AlertTriangle,
      },
    ],
  },
  {
    title: 'Denúncias',
    href: '/reports',
    icon: AlertTriangle,
    badge: 'NEW',
    children: [
      { title: 'Pendentes', href: '/reports/pending', icon: AlertTriangle },
      { title: 'Em Análise', href: '/reports/investigating', icon: FileText },
      { title: 'Resolvidas', href: '/reports/resolved', icon: Shield },
    ],
  },
  {
    title: 'Simulador',
    href: '/simulator',
    icon: GamepadIcon,
    children: [
      { title: 'Cenários', href: '/simulator/scenarios', icon: GamepadIcon },
      { title: 'Sessões', href: '/simulator/sessions', icon: Users },
      { title: 'Relatórios', href: '/simulator/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Relatórios',
    href: '/analytics',
    icon: BarChart3,
    children: [
      { title: 'Métricas', href: '/analytics/metrics', icon: BarChart3 },
      { title: 'Tendências', href: '/analytics/trends', icon: FileText },
    ],
  },
  {
    title: 'Configurações',
    href: '/settings',
    icon: Settings,
    children: [
      { title: 'Sistema', href: '/settings/system', icon: Settings },
      { title: 'Usuários', href: '/settings/users', icon: Users },
      { title: 'Segurança', href: '/settings/security', icon: Shield },
    ],
  },
  {
    title: 'Ajuda',
    href: '/help',
    icon: HelpCircle,
  },
];

export function Sidebar({ className, isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = React.useState<string[]>([]);

  const toggleExpanded = (href: string) => {
    setExpandedItems(prev =>
      prev.includes(href) ? prev.filter(item => item !== href) : [...prev, href]
    );
  };

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname?.startsWith(href);
  };

  const isExpanded = (href: string) => expandedItems.includes(href);

  const renderNavItem = (item: NavItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;
    const active = isActive(item.href);
    const expanded = isExpanded(item.href);

    return (
      <div key={item.href}>
        <div
          className={cn(
            'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            level > 0 && 'ml-4',
            active
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
        >
          <Link
            href={item.href}
            className="flex flex-1 items-center"
            onClick={onClose}
          >
            <item.icon className="mr-3 h-4 w-4" />
            <span>{item.title}</span>
            {item.badge && (
              <Badge
                variant={
                  typeof item.badge === 'string' ? 'secondary' : 'destructive'
                }
                className="ml-auto"
              >
                {item.badge}
              </Badge>
            )}
          </Link>
          {hasChildren && (
            <button
              onClick={() => toggleExpanded(item.href)}
              className="hover:bg-accent rounded p-1"
            >
              {expanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </button>
          )}
        </div>
        {hasChildren && expanded && (
          <div className="mt-1 space-y-1">
            {item.children?.map(child => renderNavItem(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="bg-background/80 fixed inset-0 z-40 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'banking-sidebar fixed top-16 left-0 z-50 h-[calc(100vh-4rem)] w-64 transform transition-transform duration-200 ease-in-out md:relative md:top-0 md:h-[calc(100vh-4rem)] md:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          className
        )}
      >
        <div className="flex h-full flex-col">
          {/* PIX Quick Actions */}
          <div className="border-b border-gray-200 p-4">
            <div className="pix-card">
              <h3 className="mb-2 text-sm font-semibold text-blue-800">
                PIX Rápido
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/pix/send"
                  className="rounded bg-blue-600 p-2 text-center text-xs text-white transition-colors hover:bg-blue-700"
                >
                  Enviar
                </Link>
                <Link
                  href="/pix/receive"
                  className="rounded bg-green-600 p-2 text-center text-xs text-white transition-colors hover:bg-green-700"
                >
                  Receber
                </Link>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <nav className="space-y-2">
              {navigation.map(item => renderNavItem(item))}
            </nav>
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4">
            <div className="text-xs text-gray-500">
              <div className="mb-2 flex items-center space-x-2">
                <Shield className="h-4 w-4 text-red-600" />
                <span className="font-medium text-red-600">PIX Seguro</span>
              </div>
              <p>v1.0.0 • Sistema de Prevenção a Fraudes</p>
              <p className="mt-1">© 2024 Internet Banking</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
