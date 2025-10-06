'use client';
import { ApolloClient, InMemoryCache, HttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = new HttpLink({
  uri: process.env.NEXT_PUBLIC_APPSYNC_URL,
});

const authLink = setContext((_, { headers }) => {
  const apiKey = process.env.NEXT_PUBLIC_APPSYNC_API_KEY;
  return {
    headers: {
      ...headers,
      'x-api-key': apiKey ?? '',
    },
  };
});

export const apolloClient = new ApolloClient({
  link: from([authLink, httpLink]),
  cache: new InMemoryCache(),
});
