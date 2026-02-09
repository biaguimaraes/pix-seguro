import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        cpf: { label: 'CPF', type: 'text' },
        accountNumber: { label: 'Conta', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Simulação de autenticação bancária
        // Em produção, isso seria uma chamada para o serviço de autenticação
        const mockUsers = [
          {
            id: '1',
            email: 'usuario@bradesco.com.br',
            password: 'senha123',
            name: 'Beatriz Guimarães',
            cpf: '123.456.789-00',
            accountNumber: '12345-6',
            agency: '1234',
            balance: 15000.5,
            avatar: null,
          },
          {
            id: '2',
            email: 'maria@bradesco.com.br',
            password: 'senha456',
            name: 'Maria Santos',
            cpf: '987.654.321-00',
            accountNumber: '65432-1',
            agency: '5678',
            balance: 8750.25,
            avatar: null,
          },
        ];

        const user = mockUsers.find(
          u =>
            u.email === credentials.email && u.password === credentials.password
        );

        if (user) {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.avatar,
            cpf: user.cpf,
            accountNumber: user.accountNumber,
            agency: user.agency,
            balance: user.balance,
          };
        }

        return null;
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.cpf = user.cpf;
        token.accountNumber = user.accountNumber;
        token.agency = user.agency;
        token.balance = user.balance;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub || '';
        session.user.cpf = token.cpf as string;
        session.user.accountNumber = token.accountNumber as string;
        session.user.agency = token.agency as string;
        session.user.balance = token.balance as number;
      }
      return session;
    },
  },
  session: {
    strategy: 'jwt',
    maxAge: parseInt(process.env.NEXT_PUBLIC_SESSION_TIMEOUT || '1800'), // 30 minutos
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
