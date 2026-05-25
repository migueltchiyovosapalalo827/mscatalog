import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import apiClient from '../api/apiClient';

type RoleOption = { value: string; label: string };

type UserFormValues = {
  name: string;
  email: string;
  password?: string;
  roles: string[];
};

type Props = {
  open: boolean;
  mode: 'create' | 'edit';
  userId?: number;
  initialValues?: {
    name?: string;
    email?: string;
    roles?: string[];
  };
  onClose: () => void;
  onSuccess?: () => void;
};

const roleOptions: RoleOption[] = [
  { value: 'OPERATOR', label: 'OPERATOR' },
  { value: 'ADMIN', label: 'ADMIN' },
];

export function UserFormModal({ open, mode, userId, initialValues, onClose, onSuccess }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const selectStyles = {
    control: (base: any) => ({
      ...base,
      borderColor: 'rgba(229,231,235,1)',
      boxShadow: 'none',
      borderRadius: 8,
      minHeight: 36,
      height: 36,
      fontSize: 13,
      backgroundColor: '#fff',
    }),
    valueContainer: (base: any) => ({
      ...base,
      padding: '0 12px',
      height: 36,
      fontSize: 13,
    }),
    indicatorsContainer: (base: any) => ({
      ...base,
      height: 36,
    }),
    placeholder: (base: any) => ({
      ...base,
      color: 'rgba(31,41,55,0.35)',
      fontSize: 13,
    }),
    multiValue: (base: any) => ({
      ...base,
      backgroundColor: '#f3f4f6',
      borderRadius: 999,
    }),
    multiValueLabel: (base: any) => ({
      ...base,
      color: 'rgba(31,41,55,0.75)',
      fontWeight: 900,
      fontSize: 12,
    }),
    multiValueRemove: (base: any) => ({
      ...base,
      ':hover': { backgroundColor: '#e5e7eb', color: 'rgba(31,41,55,0.75)' },
    }),
    option: (base: any, state: any) => ({
      ...base,
      fontSize: 13,
      backgroundColor: state.isSelected ? '#dfe7ff' : state.isFocused ? '#f3f4f6' : '#fff',
      color: '#1f2937',
      ':active': { backgroundColor: state.isSelected ? '#dfe7ff' : '#f3f4f6' },
    }),
    menu: (base: any) => ({
      ...base,
      zIndex: 2000,
    }),
  };

  const defaultValues: UserFormValues = useMemo(
    () => ({
      name: initialValues?.name ?? '',
      email: initialValues?.email ?? '',
      password: '',
      roles: initialValues?.roles ?? [],
    }),
    [initialValues],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<UserFormValues>({
    defaultValues,
  });

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    reset(defaultValues);
  }, [defaultValues, open, reset]);

  const onSubmit = async (values: UserFormValues) => {
    setServerError(null);

    const payload: Record<string, any> = {
      name: values.name,
      email: values.email,
      roles: values.roles,
    };

    if (mode === 'create') {
      payload.password = values.password;
    } else {
      if (values.password && values.password.trim() !== '') {
        payload.password = values.password;
      }
    }

    try {
      if (mode === 'create') {
        await apiClient.post('/api/users', payload);
      } else {
        if (!userId) throw new Error('userId ausente.');
        await apiClient.put(`/api/users/${userId}`, payload);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;

      if (apiErrors && typeof apiErrors === 'object') {
        if (apiErrors.name?.[0]) setError('name', { type: 'server', message: apiErrors.name[0] });
        if (apiErrors.email?.[0]) setError('email', { type: 'server', message: apiErrors.email[0] });
        if (apiErrors.password?.[0]) setError('password', { type: 'server', message: apiErrors.password[0] });

        const rolesKey = Object.keys(apiErrors).find((k) => k === 'roles' || k.startsWith('roles.'));
        if (rolesKey && apiErrors[rolesKey]?.[0]) {
          setError('roles', { type: 'server', message: apiErrors[rolesKey][0] });
        }

        setServerError(null);
        return;
      }

      setServerError(err?.response?.data?.message ?? 'Falha ao salvar usuário.');
    }
  };

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
    >
      <div style={{ width: 560, background: '#fff', borderRadius: 12, padding: 16 }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: 44 }}>
          <div style={{ fontWeight: 900, fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.2 }}>
            {mode === 'create' ? 'Cadastrar Um Usuário' : 'Editar Um Usuário'}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{ position: 'absolute', right: 0, top: 0 }}
          >
            X
          </button>
        </div>

        {serverError && <div style={{ color: '#b00020', marginTop: 10 }}>{serverError}</div>}

        <form
          onSubmit={handleSubmit(onSubmit)}
          style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'start' }}
        >
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'rgba(31,41,55,0.55)' }}>Nome</span>
            <input
              {...register('name', { required: true })}
              placeholder="Nome"
              className="web-input"
            />
            {errors.name?.message && <div style={{ color: '#b00020' }}>{errors.name.message}</div>}
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'rgba(31,41,55,0.55)' }}>Email</span>
            <input
              {...register('email', { required: true })}
              placeholder="email@x.com"
              className="web-input"
            />
            {errors.email?.message && <div style={{ color: '#b00020' }}>{errors.email.message}</div>}
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'rgba(31,41,55,0.55)' }}>
              Senha {mode === 'create' ? '(obrigatoria)' : '(opcional)'}
            </span>
            <input
              type="password"
              {...register('password', {
                required: mode === 'create',
                minLength: mode === 'create' ? 8 : undefined,
              })}
              className="web-input"
            />
            {errors.password?.message && <div style={{ color: '#b00020' }}>{errors.password.message}</div>}
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: '1 / -1' }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'rgba(31,41,55,0.55)' }}>Roles</span>
            <Controller
              name="roles"
              control={control}
              rules={{ required: true }}
              render={({ field }) => {
                const value = roleOptions.filter((o) => field.value?.includes(o.value));
                return (
                  <Select
                    isMulti
                    styles={selectStyles}
                    options={roleOptions}
                    value={value}
                    onChange={(next) =>
                      field.onChange((next as RoleOption[] | null)?.map((o) => o.value) ?? [])
                    }
                  />
                );
              }}
            />
            {errors.roles?.message && <div style={{ color: '#b00020' }}>{errors.roles.message}</div>}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', gridColumn: '1 / -1' }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="web-pill-btn web-pill-btn--outline-red"
            >
              CANCELAR
            </button>
            <button type="submit" disabled={isSubmitting} className="web-pill-btn web-pill-btn--primary">
              {isSubmitting ? 'SALVANDO...' : 'SALVAR'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

