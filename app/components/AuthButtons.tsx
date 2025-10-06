'use client';

import { useMsal } from '@azure/msal-react';
import styles from './AuthButtons.module.css';

const scopes = ['openid', 'profile', 'email', 'User.Read'];

export function LoginButton() {
  const { instance } = useMsal();
  return (
    <button
      className={`${styles.button} ${styles.login}`}
      onClick={() => instance.loginRedirect({ scopes })}
    >
      Iniciar sesión con Microsoft
    </button>
  );
}

export function LogoutButton() {
  const { instance, accounts } = useMsal();
  return (
    <button
      className={`${styles.button} ${styles.logout}`}
      onClick={() => instance.logoutRedirect({ account: accounts[0] })}
    >
      Cerrar sesión
    </button>
  );
}
