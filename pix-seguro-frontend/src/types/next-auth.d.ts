import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      cpf?: string;
      accountNumber?: string;
      agency?: string;
      balance?: number;
    };
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    cpf?: string;
    accountNumber?: string;
    agency?: string;
    balance?: number;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    cpf?: string;
    accountNumber?: string;
    agency?: string;
    balance?: number;
  }
}
