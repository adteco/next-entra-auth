# Azure Entra ID Authentication - Next.js

A Next.js proof of concept demonstrating enterprise authentication with Azure Entra ID (formerly Azure AD), featuring B2B support, social auth, custom roles and permissions, and user impersonation capabilities.

## Features

- **Azure Entra ID Authentication**: Secure enterprise authentication using NextAuth.js with Azure AD provider
- **B2B (Multi-tenant) Support**: Allow users from external Azure AD organizations to sign in
- **Social Authentication**: Integrate social identity providers via Azure Entra External Identities
- **Custom Roles & Permissions**: Fine-grained RBAC with Admin, Manager, User, and Guest roles
- **User Impersonation**: Administrators can view the app as other users for support purposes
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Modern, responsive UI design

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Authentication**: NextAuth.js with Azure AD provider
- **Styling**: Tailwind CSS
- **Node.js**: v18+

## Getting Started

### 1. Azure Entra ID Setup

1. Go to [Azure Portal](https://portal.azure.com) → Azure Active Directory → App registrations
2. Click "New registration"
3. Configure the app:
   - **Name**: Your app name (e.g., "Next.js Auth Demo")
   - **Supported account types**: Choose based on your needs:
     - Single tenant: Only your organization
     - Multi-tenant: Any Azure AD organization (for B2B)
     - Multi-tenant + personal Microsoft accounts
   - **Redirect URI**: 
     - Type: Web
     - URL: `http://localhost:3000/api/auth/callback/azure-ad`

4. After creation, note down:
   - **Application (client) ID**
   - **Directory (tenant) ID**

5. Go to "Certificates & secrets" → "New client secret"
   - Add a description and expiration
   - Copy the **Value** (this is your client secret - save it securely!)

### 2. Configure Token Claims (Optional)

To include custom roles in tokens:

1. Go to your App Registration → "Token configuration"
2. Click "Add optional claim"
3. Select "ID" token type
4. Select claims like `email`, `preferred_username`
5. For custom roles, go to "App roles" and create roles (Admin, Manager, User, Guest)

### 3. Enable Social Auth (Optional)

To allow social sign-in (Google, Facebook, etc.):

1. Go to Azure Portal → Azure AD → External Identities → Identity providers
2. Add your preferred social identity providers
3. Configure them with their respective client IDs and secrets

### 4. Project Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Edit .env.local with your Azure credentials
```

### 5. Environment Variables

Edit `.env.local` with your Azure Entra credentials:

```env
# Azure Entra (Azure AD) Configuration
AZURE_AD_CLIENT_ID=your-client-id
AZURE_AD_CLIENT_SECRET=your-client-secret
AZURE_AD_TENANT_ID=your-tenant-id

# For B2B/Multi-tenant support, use "common" or "organizations"
# AZURE_AD_TENANT_ID=common

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-generate-with-openssl-rand-base64-32

# Impersonation Settings
ENABLE_IMPERSONATION=true
```

Generate a secure NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### 6. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
src/
├── app/
│   ├── api/auth/[...nextauth]/   # NextAuth API route
│   ├── auth/
│   │   ├── signin/               # Custom sign-in page
│   │   └── error/                # Auth error page
│   ├── admin/                    # Admin panel (Admin role required)
│   ├── dashboard/                # User dashboard
│   ├── manager/                  # Manager view (Manager role required)
│   ├── profile/                  # User profile
│   └── page.tsx                  # Landing page
├── components/
│   ├── admin/
│   │   └── ImpersonationControls.tsx
│   ├── layout/
│   │   └── Navbar.tsx
│   └── providers/
│       └── SessionProvider.tsx
├── lib/auth/
│   ├── authorization.ts          # Permission checking utilities
│   ├── config.ts                 # NextAuth configuration
│   └── impersonation.ts          # User impersonation logic
└── types/
    └── auth.ts                   # TypeScript types for auth
```

## Roles and Permissions

| Role    | Permissions |
|---------|-------------|
| Admin   | All permissions including user management, impersonation |
| Manager | Team management, analytics, content management |
| User    | View/create/edit content |
| Guest   | View content only (read-only) |

### Permission Hierarchy

Roles are hierarchical: Admin > Manager > User > Guest

Users with higher roles inherit all permissions from lower roles.

## User Impersonation

Administrators can impersonate other users to:
- Debug issues from a user's perspective
- Provide customer support
- Test role-based access

**Security rules:**
- Only users with `IMPERSONATE_USERS` permission can impersonate
- Cannot impersonate users with higher privileges
- Impersonation sessions expire after 1 hour
- Clear visual indicator when impersonating

## B2B Multi-Tenant Setup

To enable users from other Azure AD organizations:

1. Set `AZURE_AD_TENANT_ID=common` or `AZURE_AD_TENANT_ID=organizations`
2. Users from any Azure AD tenant can sign in
3. Optionally restrict to specific tenants in `signIn` callback (see `src/lib/auth/config.ts`)

## Customization

### Adding New Roles

1. Edit `src/types/auth.ts` to add the role to the `Role` enum
2. Define permissions for the new role in `ROLE_PERMISSIONS`
3. Update the `getRoleFromClaims` function in `src/lib/auth/config.ts`

### Adding New Permissions

1. Add the permission to the `Permission` enum in `src/types/auth.ts`
2. Assign it to appropriate roles in `ROLE_PERMISSIONS`
3. Use `hasPermission()` in your components/pages to check access

## Production Deployment

1. Update `NEXTAUTH_URL` to your production URL
2. Ensure `NEXTAUTH_SECRET` is set securely
3. Add production redirect URI in Azure Portal
4. Consider using Azure Key Vault for secrets
5. Enable HTTPS (required for production OAuth)

## Troubleshooting

### "Invalid redirect_uri" error
- Verify the redirect URI in Azure Portal matches exactly
- Check that you're using the correct tenant ID

### "AADSTS50011" error
- The reply URL is not configured in Azure AD
- Add `http://localhost:3000/api/auth/callback/azure-ad` to allowed redirect URIs

### Session not persisting
- Check that `NEXTAUTH_SECRET` is set
- Verify cookie settings for your domain

## License

MIT License
