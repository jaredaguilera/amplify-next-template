'use client';

import { useMsal } from '@azure/msal-react';
import { useEffect, useState } from 'react';
import { LoginButton, LogoutButton } from '@/app/components/AuthButtons';
import { Flex, View, Heading, Text, Button, Card, Image } from '@aws-amplify/ui-react';
import styles from './page.module.css';

export default function Home() {
  const { instance, accounts } = useMsal();
  const account = accounts[0];
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    (async () => {
      if (!account) return;
      const { accessToken } = await instance.acquireTokenSilent({
        account,
        scopes: ['User.Read'],
      });
      const res = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) setMe(await res.json());
    })();
  }, [account, instance]);

  return (
    <View className={styles.container}>
      <div className={styles.stack}>
        <Image src="/assets/icons/logo.svg" alt="Logo" className={styles.logo} />

        <Card className={styles.card}>
          <Heading level={2} className={styles.title}>
            Administrador
          </Heading>

          {!account ? (
            <View style={{ textAlign: 'center' }}>
              <Text style={{ marginBottom: '1rem', color: '#333' }}>No autenticado.</Text>
              <LoginButton />
            </View>
          ) : (
            <View>
              <Text style={{ color: '#333', marginBottom: '1rem' }}>
                <strong>Sesión:</strong> {account.username}
              </Text>

              <Flex justifyContent="flex-start" gap="0.5rem" marginBottom="1rem">
                <LogoutButton />
                <Button
                  className={styles.btnDanger}
                  onClick={() => (window.location.href = '/dashboard')}
                >
                  Ir al Dashboard
                </Button>
              </Flex>

              {me && (
                <pre className={styles.json}>
                  {JSON.stringify(me, null, 2)}
                </pre>
              )}
            </View>
          )}
        </Card>
      </div>
    </View>
  );
}
