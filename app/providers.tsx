'use client';

import { ReactNode } from 'react';
import { PublicClientApplication, EventType, type EventMessage } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';

import { ApolloClient, InMemoryCache, HttpLink, from, ApolloProvider } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

// MSAL
const pca = new PublicClientApplication({
  auth: {
    clientId: process.env.NEXT_PUBLIC_AZURE_CLIENT_ID!,
    authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_AZURE_TENANT_ID}`,
    redirectUri: process.env.NEXT_PUBLIC_REDIRECT_URI,
    postLogoutRedirectUri: process.env.NEXT_PUBLIC_POST_LOGOUT_REDIRECT_URI,
  },
  cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: true },
});

pca.addEventCallback((e: EventMessage) => {
  if (e.eventType === EventType.LOGIN_SUCCESS && e.payload && 'account' in e.payload) {
    pca.setActiveAccount((e.payload as any).account);
  }
});

// Apollo (API Key, dev)
const httpLink = new HttpLink({ uri: process.env.NEXT_PUBLIC_APPSYNC_URL });
const authLink = setContext((_, { headers }) => ({
  headers: { ...headers, 'x-api-key': process.env.NEXT_PUBLIC_APPSYNC_API_KEY ?? '' },
}));
console.log(process.env.NEXT_PUBLIC_APPSYNC_API_KEY);
const apollo = new ApolloClient({ link: from([authLink, httpLink]), cache: new InMemoryCache() });

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MsalProvider instance={pca}>
      <ApolloProvider client={apollo}>{children}</ApolloProvider>
    </MsalProvider>
  );
}
