import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import apiClient from '../api/apiClient';

type CategoryFormValues = {
  name: string;
};

type Props = {
  open: boolean;
  mode: 'create' | 'edit';
  categoryId?: number;
  initialName?: string;
  onClose: () => void;
  onSuccess?: () => void;
};

export function CategoryFormModal({ open, mode, categoryId, initialName, onClose, onSuccess }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<CategoryFormValues>({
    defaultValues: { name: initialName ?? '' },
  });

  useEffect(() => {
    if (open) {
      reset({ name: initialName ?? '' });
      setServerError(null);
    }
  }, [initialName, open, reset]);

  const onSubmit = async (values: CategoryFormValues) => {
    setServerError(null);

    try {
      if (mode === 'create') {
        await apiClient.post('/api/categories', values);
      } else {
        if (!categoryId) throw new Error('categoryId ausente.');
        await apiClient.put(`/api/categories/${categoryId}`, values);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;

      if (apiErrors?.name?.[0]) {
        setError('name', { type: 'server', message: apiErrors.name[0] });
        setServerError(null);
        return;
      }

      setServerError(err?.response?.data?.message ?? 'Falha ao salvar categoria.');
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
      <div style={{ width: 520, background: '#fff', borderRadius: 12, padding: 16 }}>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingRight: 44,
          }}
        >
          <div style={{ fontWeight: 900, fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.2 }}>
            {mode === 'create' ? 'Cadastrar Categoria' : 'Editar Categoria'}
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

        <form onSubmit={handleSubmit(onSubmit)} style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'rgba(31,41,55,0.55)' }}>Nome</span>
            <input {...register('name', { required: true })} className="web-input" />
            {errors.name?.message && <div style={{ color: '#b00020' }}>{errors.name.message}</div>}
          </label>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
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

