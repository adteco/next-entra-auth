import { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import { Role, Permission, ROLE_PERMISSIONS, ImpersonationContext } from "@/types/auth";

// Helper to get role from Azure AD groups/claims
function getRoleFromClaims(profile: any): Role {
  // Check for role claims from Azure AD
  // This can be configured in Azure AD App Registration -> Token Configuration
  const roles = profile.roles || [];
  
  if (roles.includes("Admin") || profile.extension_role === "admin") {
    return Role.ADMIN;
  }
  if (roles.includes("Manager") || profile.extension_role === "manager") {
    return Role.MANAGER;
  }
  if (roles.includes("User") || profile.extension_role === "user") {
    return Role.USER;
  }
  
  // Default role for authenticated users
  return Role.USER;
}

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID!,
      authorization: {
        params: {
          scope: "openid profile email User.Read",
        },
      },
      // Enable B2B by using "common" or "organizations" as tenantId
      // This allows users from other Azure AD tenants to sign in
    }),
  ],
  
  callbacks: {
    async jwt({ token, user, account, profile }) {
      // Initial sign in
      if (account && user) {
        const role = getRoleFromClaims(profile);
        
        return {
          ...token,
          id: user.id,
          role: role,
          permissions: ROLE_PERMISSIONS[role],
          tenantId: (profile as any)?.tid, // Azure AD tenant ID
          accessToken: account.access_token,
        };
      }
      
      return token;
    },
    
    async session({ session, token }) {
      // Send properties to the client
      session.user = {
        ...session.user,
        id: token.id as string,
        role: token.role as Role,
        permissions: token.permissions as Permission[],
        tenantId: token.tenantId as string | undefined,
        impersonation: token.impersonation as ImpersonationContext | undefined,
      };
      session.accessToken = token.accessToken as string;
      
      return session;
    },
    
    async signIn({ user, account, profile }) {
      // You can add custom sign-in logic here
      // For example, checking if the user's tenant is allowed (B2B whitelist)
      
      // Example: Block sign-in from specific tenants
      // const tenantId = (profile as any)?.tid;
      // const allowedTenants = ['tenant-id-1', 'tenant-id-2'];
      // if (!allowedTenants.includes(tenantId)) {
      //   return false;
      // }
      
      return true;
    },
  },
  
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  
  debug: process.env.NODE_ENV === "development",
};
