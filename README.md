# Azure Entra ID Authentication - Next.js (MSAL)

A Next.js proof of concept demonstrating enterprise authentication with Microsoft Entra ID using **MSAL.js** (Microsoft Authentication Library), following Microsoft's official patterns.

## Features

- **Microsoft Entra ID Authentication**: Client-side authentication using MSAL.js
- **B2B (Multi-tenant) Support**: Allow users from external Azure AD organizations
- **Custom Roles & Permissions**: Fine-grained RBAC with Admin, Manager, User, and Guest roles
- **TypeScript**: Full type safety throughout the application
- **Tailwind CSS**: Modern, responsive UI design

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Authentication**: MSAL.js (@azure/msal-browser, @azure/msal-react)
- **Styling**: Tailwind CSS

## Getting Started

### 1. Register Your App in Microsoft Entra

1. Go to [entra.microsoft.com](https://entra.microsoft.com)
2. Navigate: **Identity → Applications → App registrations**
3. Click **"+ New registration"**
4. Configure:
   - **Name**: `next-entra-auth` (or your app name)
   - **Supported account types**: Choose based on your needs
   - **Redirect URI**: 
     - Platform: **Single-page application**
     - URL: `http://localhost:3000`

5. After creation, copy from the **Overview** page:
   - **Application (client) ID**
   - **Directory (tenant) ID**

### 2. Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_AZURE_AD_CLIENT_ID=your-client-id-here
NEXT_PUBLIC_AZURE_AD_TENANT_ID=your-tenant-id-here
```

### 3. Run the Development Server

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── admin/          # Admin panel (Admin role required)
│   ├── dashboard/      # User dashboard
│   ├── manager/        # Manager view (Manager role required)
│   ├── profile/        # User profile
│   └── page.tsx        # Landing page
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx
│   ├── layout/
│   │   └── Navbar.tsx
│   └── providers/
│       └── MsalProvider.tsx
├── lib/auth/
│   ├── authConfig.ts   # MSAL configuration
│   ├── authorization.ts # Permission utilities
│   └── useAuth.ts      # Custom auth hook
└── types/
    └── auth.ts         # Role & permission types
```

## Roles and Permissions

| Role    | Permissions |
|---------|-------------|
| Admin   | All permissions |
| Manager | Team management, analytics, content |
| User    | View/create/edit content |
| Guest   | View content only |

## Multi-Tenant (B2B) Support

For B2B scenarios, set your tenant ID to `common` or `organizations`:

```env
NEXT_PUBLIC_AZURE_AD_TENANT_ID=common
```

## Adding Custom Roles

1. In Azure Portal: **App registrations → Your app → App roles**
2. Create roles: Admin, Manager, User
3. Assign users to roles in **Enterprise applications**
4. Roles will appear in the ID token claims

## Resources

- [Microsoft MSAL.js Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js)
- [Microsoft Entra ID Documentation](https://learn.microsoft.com/en-us/entra/identity-platform/)
- [MSAL React Tutorial](https://learn.microsoft.com/en-us/entra/identity-platform/tutorial-single-page-app-react-register-app)

## License

MIT
