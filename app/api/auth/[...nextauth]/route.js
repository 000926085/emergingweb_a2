import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

async function openDB() {
  return open({
    filename: "./database.db",
    driver: sqlite3.Database
  });
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const db = await openDB();

        const user = await db.get(
          `SELECT a.account_id AS id, a.username, a.password, r.name AS role
          FROM accounts a
          JOIN roles r ON a.role_id = r.role_id
          WHERE a.username = ?`,
          [credentials.username]
        );

        if (!user) {
          console.log("No user found for", credentials.username);
          return null;
        }

        const valid = await bcrypt.compare(credentials.password, user.password);
        if (!valid) {
          console.log("Invalid password");
          return null;
        }

        console.log("Login successful:", user.username);
        return {
          id: user.id,
          name: user.username, 
          role: user.role,    
        };
      }
    })
  ],

  callbacks: {
  async jwt({ token, user }) {
    console.log("JWT callback:", { token, user });
    if (user) {
      token.id = user.id;
      token.username = user.name;
      token.role = user.role;
    }
    return token;
  },
  async session({ session, token }) {
    console.log("Session callback:", { session, token });
    if (session.user) {
      session.user.id = token.id;
      session.user.name = token.username;
      session.user.role = token.role;
    }
    return session;
  },
},

  session: {
    strategy: "jwt"
  },

  pages: {
    signIn: "/login"
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };