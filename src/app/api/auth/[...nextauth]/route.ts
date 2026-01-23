import NextAuth from 'next-auth';
import SteamProvider from 'next-auth-steam';
import { NextRequest } from 'next/server';

async function handler(req: NextRequest, ctx: any) {
    return NextAuth(req, ctx, {
        providers: [
            SteamProvider(req, {
                clientSecret: process.env.STEAM_API_KEY!,
                callbackUrl: `${process.env.NEXTAUTH_URL}/api/auth/callback`,
            }),
        ],
        callbacks: {
            async session({ session, token }: any) {
                if (session.user) {
                    session.user.steamId = token.sub;
                }
                return session;
            },
        },
        secret: process.env.NEXTAUTH_SECRET,
    });
}

export { handler as GET, handler as POST };
