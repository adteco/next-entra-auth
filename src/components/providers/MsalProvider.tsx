"use client";

import { ReactNode, useEffect, useState } from "react";
import { MsalProvider as MsalReactProvider } from "@azure/msal-react";
import { PublicClientApplication, EventType, EventMessage, AuthenticationResult } from "@azure/msal-browser";
import { msalConfig } from "@/lib/auth/authConfig";

// Create MSAL instance outside of component to avoid recreation on re-renders
let msalInstance: PublicClientApplication | null = null;

function getMsalInstance(): PublicClientApplication {
  if (!msalInstance) {
    msalInstance = new PublicClientApplication(msalConfig);
  }
  return msalInstance;
}

interface Props {
  children: ReactNode;
}

export default function MsalProvider({ children }: Props) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [instance, setInstance] = useState<PublicClientApplication | null>(null);

  useEffect(() => {
    const initializeMsal = async () => {
      const msalInstance = getMsalInstance();
      
      // Initialize MSAL
      await msalInstance.initialize();
      
      // Handle redirect promise (for redirect flow)
      await msalInstance.handleRedirectPromise();

      // Set the active account if one exists
      const accounts = msalInstance.getAllAccounts();
      if (accounts.length > 0) {
        msalInstance.setActiveAccount(accounts[0]);
      }

      // Listen for sign-in events
      msalInstance.addEventCallback((event: EventMessage) => {
        if (event.eventType === EventType.LOGIN_SUCCESS && event.payload) {
          const payload = event.payload as AuthenticationResult;
          msalInstance.setActiveAccount(payload.account);
        }
      });

      setInstance(msalInstance);
      setIsInitialized(true);
    };

    initializeMsal();
  }, []);

  if (!isInitialized || !instance) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 dark:text-gray-400">Initializing authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <MsalReactProvider instance={instance}>
      {children}
    </MsalReactProvider>
  );
}
