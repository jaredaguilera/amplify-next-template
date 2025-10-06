'use client';

import { useQuery, useMutation } from '@apollo/client';
import { LIST_PS, CREATE_PS, UPDATE_PS, DELETE_PS } from './ps-queries';
import { useEffect, useMemo, useState } from 'react';
import { useMsal } from '@azure/msal-react';
import { useRouter } from 'next/navigation';
import { InteractionStatus } from '@azure/msal-browser';
import styles from './page.module.css';

type AccountSpec = {
  accountType: string;
  accountSubType: string;
  minimumOpeningAmount: string;
  overdraftAvailability: boolean;
  overdraftLimit?: string | null;
  interestRateCredit?: string | null;
  periodRateCredit?: string | null;
  interestRateDebit?: string | null;
  periodRateDebit?: string | null;
  maximumOperations?: number | null;
  operationScope?: string | null;
};

type MaintenanceCost = {
  periodicity: string;
  amount: number;
  currency: string;
  base?: string | null;
  exemptionCondition?: string | null;
};

const emptyAccount: AccountSpec = {
  accountType: '',
  accountSubType: '',
  minimumOpeningAmount: '',
  overdraftAvailability: false,
};

export default function Dashboard() {
  const router = useRouter();
  const { accounts, inProgress } = useMsal();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!mounted) return;
    if (inProgress === InteractionStatus.None && accounts.length === 0) {
      router.replace('/');
    }
  }, [mounted, inProgress, accounts, router]);

  const isAuthed = mounted && inProgress === InteractionStatus.None && accounts.length > 0;

  const [input, setInput] = useState<null | {
    productServiceId: string;
    productServiceType: string;
    productServiceName: string;
    providerId: string;
    providerName: string;
    currency: string;
    status: string;
    validFrom: string; // ISO
    validTo?: string;
    description?: string;
    commissions?: string[];
    termsDuration?: number;
    benefits?: string;
    eligibilityCriteria?: string;
    clientType?: string;
    minOpeningStandards?: string;
    additionalNotes?: string;
    maintenanceCost?: MaintenanceCost;
    accounts: AccountSpec[];
  }>(null);

  useEffect(() => {
    if (!mounted) return;
    setInput({
      productServiceId: '',
      productServiceType: 'Cuenta',
      productServiceName: '',
      providerId: '',
      providerName: '',
      currency: 'CLP',
      status: 'Activo',
      validFrom: new Date().toISOString(),
      validTo: undefined,
      description: '',
      commissions: [],
      termsDuration: 12,
      benefits: '',
      eligibilityCriteria: '',
      clientType: 'Persona Natural',
      minOpeningStandards: '',
      additionalNotes: '',
      maintenanceCost: {
        periodicity: 'Mensual',
        amount: 1500,
        currency: 'CLP',
        base: 'Saldo promedio mensual',
      },
      accounts: [{ ...emptyAccount }],
    });
  }, [mounted]);

  const onChange = (k: string, v: any) => setInput((s) => (s ? { ...s, [k]: v } : s));

  const addAccount = () =>
    setInput((s) => (s ? { ...s, accounts: [...s.accounts, { ...emptyAccount }] } : s));

  const removeAccount = (i: number) =>
    setInput((s) => (s ? { ...s, accounts: s.accounts.filter((_, idx) => idx !== i) } : s));

  const updateAccount = (i: number, k: keyof AccountSpec, v: any) =>
    setInput((s) => {
      if (!s) return s;
      const arr = [...s.accounts];
      arr[i] = { ...arr[i], [k]: v };
      return { ...s, accounts: arr };
    });

  const { data, loading, error, refetch } = useQuery(LIST_PS, {
    skip: !isAuthed,
  });

  const [createPS] = useMutation(CREATE_PS);
  const [updatePS] = useMutation(UPDATE_PS);
  const [deletePS] = useMutation(DELETE_PS);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input) return;
    const id = input.productServiceId.trim();

    if (!id) { alert('Falta productServiceId'); return; }
    const latest = await refetch?.();
    const list = latest?.data?.listProductServices ?? data?.listProductServices ?? [];
    const exists = list.some((ps: any) => ps.productServiceId === id);
    const op = exists ? updatePS : createPS;
    await op({ variables: { input } });
    await refetch?.();
    alert(exists ? 'Actualizado' : 'Creado');
  };

  const del = async (id: string) => {
    await deletePS({ variables: { id } });
    await refetch?.();
    alert('Eliminado');
  };

  if (!mounted || inProgress !== InteractionStatus.None || !input) {
    return null;
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <h1 className={styles.title}>Términos y Condiciones</h1>

        {/* FORM */}
        <form onSubmit={save} className={styles.form}>
          <div className={styles.grid2}>
            <input className={styles.input} placeholder="productServiceId (ej. ACC_001)"
              value={input.productServiceId}
              onChange={(e) => onChange('productServiceId', e.target.value)}
              required />
            <input className={styles.input} placeholder="productServiceName"
              value={input.productServiceName}
              onChange={(e) => onChange('productServiceName', e.target.value)}
              required />
            <input className={styles.input} placeholder="productServiceType"
              value={input.productServiceType}
              onChange={(e) => onChange('productServiceType', e.target.value)} />
            <input className={styles.input} placeholder="providerId"
              value={input.providerId}
              onChange={(e) => onChange('providerId', e.target.value)} />
            <input className={styles.input} placeholder="providerName"
              value={input.providerName}
              onChange={(e) => onChange('providerName', e.target.value)} />
            <input className={styles.input} placeholder="currency"
              value={input.currency}
              onChange={(e) => onChange('currency', e.target.value)} />
            <input className={styles.input} placeholder="status"
              value={input.status}
              onChange={(e) => onChange('status', e.target.value)} />
            <input className={styles.input} type="datetime-local"
              value={toLocalDT(input.validFrom)}
              onChange={(e) => onChange('validFrom', new Date(e.target.value).toISOString())} />
            <input className={styles.input} type="datetime-local"
              value={input.validTo ? toLocalDT(input.validTo) : ''}
              onChange={(e) => onChange('validTo', e.target.value ? new Date(e.target.value).toISOString() : undefined)} />
          </div>

          <textarea className={styles.textarea} placeholder="description"
            value={input.description ?? ''}
            onChange={(e) => onChange('description', e.target.value)} />

          {/* MaintenanceCost */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>maintenanceCost</legend>
            <div className={styles.grid3}>
              <input className={styles.input} placeholder="periodicity"
                value={input.maintenanceCost?.periodicity ?? ''}
                onChange={(e) => onChange('maintenanceCost', { ...input.maintenanceCost!, periodicity: e.target.value })} />
              <input className={styles.input} type="number" placeholder="amount"
                value={input.maintenanceCost?.amount ?? 0}
                onChange={(e) => onChange('maintenanceCost', { ...input.maintenanceCost!, amount: Number(e.target.value) })} />
              <input className={styles.input} placeholder="currency"
                value={input.maintenanceCost?.currency ?? ''}
                onChange={(e) => onChange('maintenanceCost', { ...input.maintenanceCost!, currency: e.target.value })} />
            </div>
            <div className={styles.grid2} style={{ marginTop: 8 }}>
              <input className={styles.input} placeholder="base"
                value={input.maintenanceCost?.base ?? ''}
                onChange={(e) => onChange('maintenanceCost', { ...input.maintenanceCost!, base: e.target.value })} />
              <input className={styles.input} placeholder="exemptionCondition"
                value={input.maintenanceCost?.exemptionCondition ?? ''}
                onChange={(e) => onChange('maintenanceCost', { ...input.maintenanceCost!, exemptionCondition: e.target.value })} />
            </div>
          </fieldset>

          {/* Accounts */}
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>accounts</legend>
            {input.accounts.map((acc, i) => (
              <div key={i} className={styles.accountCard}>
                <div className={styles.grid3}>
                  <input className={styles.input} placeholder="accountType"
                    value={acc.accountType}
                    onChange={(e) => updateAccount(i, 'accountType', e.target.value)} />
                  <input className={styles.input} placeholder="accountSubType"
                    value={acc.accountSubType}
                    onChange={(e) => updateAccount(i, 'accountSubType', e.target.value)} />
                  <input className={styles.input} placeholder="minimumOpeningAmount"
                    value={acc.minimumOpeningAmount}
                    onChange={(e) => updateAccount(i, 'minimumOpeningAmount', e.target.value)} />

                  <label className={styles.actionsRow}>
                    <input type="checkbox"
                      checked={acc.overdraftAvailability}
                      onChange={(e) => updateAccount(i, 'overdraftAvailability', e.target.checked)} />
                    overdraftAvailability
                  </label>

                  <input className={styles.input} placeholder="overdraftLimit"
                    value={acc.overdraftLimit ?? ''}
                    onChange={(e) => updateAccount(i, 'overdraftLimit', e.target.value)} />
                  <input className={styles.input} placeholder="interestRateCredit"
                    value={acc.interestRateCredit ?? ''}
                    onChange={(e) => updateAccount(i, 'interestRateCredit', e.target.value)} />
                  <input className={styles.input} placeholder="periodRateCredit"
                    value={acc.periodRateCredit ?? ''}
                    onChange={(e) => updateAccount(i, 'periodRateCredit', e.target.value)} />
                  <input className={styles.input} placeholder="interestRateDebit"
                    value={acc.interestRateDebit ?? ''}
                    onChange={(e) => updateAccount(i, 'interestRateDebit', e.target.value)} />
                  <input className={styles.input} placeholder="periodRateDebit"
                    value={acc.periodRateDebit ?? ''}
                    onChange={(e) => updateAccount(i, 'periodRateDebit', e.target.value)} />
                  <input className={styles.input} type="number" placeholder="maximumOperations"
                    value={acc.maximumOperations ?? 0}
                    onChange={(e) => updateAccount(i, 'maximumOperations', Number(e.target.value))} />
                  <input className={styles.input} placeholder="operationScope"
                    value={acc.operationScope ?? ''}
                    onChange={(e) => updateAccount(i, 'operationScope', e.target.value)} />
                </div>

                <div className={styles.actionsRow} style={{ marginTop: 8 }}>
                  <button type="button" className={`${styles.btn} ${styles.btnGhost}`}
                    onClick={() => removeAccount(i)}>
                    Quitar cuenta
                  </button>
                </div>
              </div>
            ))}

            <button type="button" className={`${styles.btn} ${styles.btnPrimary}`} onClick={addAccount}>
              Agregar cuenta
            </button>
          </fieldset>

          <div className={styles.actionsRow}>
            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`}>Guardar</button>
          </div>
        </form>

        {/* LISTADO */}
        {loading && <p>Cargando…</p>}
        {error && <p style={{ color: 'crimson' }}>{error.message}</p>}

        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th><th>Proveedor</th><th>Estado</th><th>Desde</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data?.listProductServices?.map((p: any) => (
              <tr key={p.productServiceId}>
                <td>{p.productServiceId}</td>
                <td>{p.productServiceName}</td>
                <td>{p.providerName}</td>
                <td>
                  <span className={`${styles.badge} ${p.status === 'Activo' ? styles.badgeOk : styles.badgeWarn}`}>
                    {p.status}
                  </span>
                </td>
                <td>{new Date(p.validFrom).toLocaleDateString()}</td>
                <td>
                  <div className={styles.actionsRow}>
                    <button
                      className={`${styles.btn} ${styles.btnGhost}`}
                      onClick={() => onChange('productServiceId', p.productServiceId)}
                    >
                      Editar
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnDanger}`}
                      onClick={() => del(p.productServiceId)}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '12px' , marginTop: '18px'}}>
          <button
            type="button"
            onClick={() => (window.location.href = '/')}
            className={`${styles.btn} ${styles.btnGhost}`}
          >
            ← Volver al inicio
          </button>
        </div>
      </div>
    </div>

  );
}
function toLocalDT(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}
