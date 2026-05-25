import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import Select from 'react-select';
import apiClient from '../api/apiClient';

type CategoryOption = { value: number; label: string };

type ProductFormValues = {
  name: string;
  description: string;
  price: number | string;
  categoryIds: number[];
  image?: FileList;
};

type Props = {
  open: boolean;
  mode: 'create' | 'edit';
  productId?: number;
  initialValues?: {
    name?: string;
    description?: string;
    price?: number | string;
    categoryIds?: number[];
    imageUrl?: string | null;
  };
  onClose: () => void;
  onSuccess?: () => void;
};

export function ProductFormModal({ open, mode, productId, initialValues, onClose, onSuccess }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);
  const initialImageUrl = initialValues?.imageUrl ?? null;
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImageUrl);
  const objectUrlRef = useRef<string | null>(null);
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
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const defaultValues: ProductFormValues = useMemo(
    () => ({
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      price: initialValues?.price ?? '',
      categoryIds: initialValues?.categoryIds ?? [],
    }),
    [initialValues],
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { isSubmitting, errors },
  } = useForm<ProductFormValues>({
    defaultValues,
  });

  useEffect(() => {
    if (!open) return;

    setServerError(null);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreviewUrl(initialImageUrl);
    reset(defaultValues);

    setLoadingCategories(true);
    apiClient
      .get('/api/categories')
      .then((res) => {
        const cats = res.data?.data ?? [];
        setCategoryOptions(
          cats.map((c: { id: number; name: string }) => ({
            value: c.id,
            label: c.name,
          })),
        );
      })
      .catch(() => setCategoryOptions([]))
      .finally(() => setLoadingCategories(false));
  }, [defaultValues, open, reset]);

  const handleClose = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreviewUrl(initialImageUrl);
    onClose();
  };

  const onSubmit = async (values: ProductFormValues) => {
    setServerError(null);

    const formData = new FormData();
    formData.append('name', values.name);
    formData.append('description', values.description);
    formData.append('price', String(values.price));

    values.categoryIds.forEach((id) => {
      formData.append('categoryIds[]', String(id));
    });

    const file = values.image?.[0];
    if (file) {
      formData.append('image', file);
    }

    try {
      if (mode === 'create') {
        await apiClient.post('/api/products', formData);
      } else {
        if (!productId) throw new Error('productId ausente.');
        await apiClient.put(`/api/products/${productId}`, formData);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      const apiErrors = err?.response?.data?.errors;

      if (apiErrors && typeof apiErrors === 'object') {
        if (apiErrors.name?.[0]) setError('name', { type: 'server', message: apiErrors.name[0] });
        if (apiErrors.description?.[0]) setError('description', { type: 'server', message: apiErrors.description[0] });
        if (apiErrors.price?.[0]) setError('price', { type: 'server', message: apiErrors.price[0] });

        const categoryKey = Object.keys(apiErrors).find((k) => k === 'categoryIds' || k.startsWith('categoryIds.'));
        if (categoryKey && apiErrors[categoryKey]?.[0]) {
          setError('categoryIds', { type: 'server', message: apiErrors[categoryKey][0] });
        }

        if (apiErrors.image?.[0]) setError('image', { type: 'server', message: apiErrors.image[0] });

        setServerError(null);
        return;
      }

      setServerError(err?.response?.data?.message ?? 'Falha ao salvar produto.');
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
      <div style={{ width: 620, maxWidth: '95vw', background: '#fff', borderRadius: 12, padding: 16 }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: 52 }}>
          <div style={{ fontWeight: 900, fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.2 }}>
            {mode === 'create' ? 'CADASTRAR UM PRODUTO' : 'EDITAR UM PRODUTO'}
          </div>
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: 30,
              height: 30,
              borderRadius: 8,
              border: '1px solid rgba(229,231,235,1)',
              background: '#fff',
              cursor: 'pointer',
              fontWeight: 900,
              color: 'rgba(31,41,55,0.7)',
            }}
          >
            X
          </button>
        </div>

        {serverError && <div style={{ color: '#b00020', marginTop: 10 }}>{serverError}</div>}

        <form
          onSubmit={handleSubmit(onSubmit)}
          style={{
            marginTop: 12,
            display: 'grid',
            gridTemplateColumns: '260px 1fr',
            gap: 18,
            alignItems: 'start',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              {...register('name', { required: true })}
              className="web-input"
              placeholder="Nome"
            />
            {errors.name?.message && <div style={{ color: '#b00020' }}>{errors.name.message}</div>}

            <Controller
              name="categoryIds"
              control={control}
              rules={{ required: true }}
              render={({ field }) => {
                const value = categoryOptions.filter((o) => field.value?.includes(o.value));
                return (
                  <Select
                    isMulti
                    isLoading={loadingCategories}
                    styles={selectStyles}
                    options={categoryOptions}
                    value={value}
                    placeholder=" "
                    onChange={(next) =>
                      field.onChange((next as CategoryOption[] | null)?.map((o) => o.value) ?? [])
                    }
                  />
                );
              }}
            />
            {errors.categoryIds?.message && <div style={{ color: '#b00020' }}>{errors.categoryIds.message}</div>}

            <input
              type="number"
              step="0.01"
              {...register('price', { required: true, valueAsNumber: true })}
              className="web-input"
              placeholder="Kz 0.00"
            />
            {errors.price?.message && <div style={{ color: '#b00020' }}>{errors.price.message}</div>}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
              <input
                id="product-image-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                {...register('image', {
                  onChange: (e: any) => {
                    const file = e.target.files?.[0] as File | undefined;
                    if (objectUrlRef.current) {
                      URL.revokeObjectURL(objectUrlRef.current);
                      objectUrlRef.current = null;
                    }
                    if (file) {
                      objectUrlRef.current = URL.createObjectURL(file);
                      setPreviewUrl(objectUrlRef.current);
                    } else {
                      setPreviewUrl(initialImageUrl);
                    }
                  },
                })}
              />

              <label
                htmlFor="product-image-input"
                style={{
                  display: 'inline-flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  width: 180,
                  background: '#9aa0a6',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '10px 12px',
                  fontSize: 12,
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  userSelect: 'none',
                  marginTop: 4,
                }}
              >
                ADICIONAR IMAGEM
              </label>

              <div style={{ fontSize: 11.5, color: 'rgba(31, 41, 55, 0.6)' }}>
                As imagens devem ser JPG ou PNG e no máximo 5mb.
              </div>
              {errors.image?.message && <div style={{ color: '#b00020' }}>{errors.image.message}</div>}

              <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 6 }}>
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Pré-visualização"
                    style={{
                      width: 120,
                      height: 92,
                      objectFit: 'cover',
                      borderRadius: 6,
                      background: '#f2f2f2',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 120,
                      height: 92,
                      borderRadius: 6,
                      background: '#f2f2f2',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <textarea
              {...register('description', { required: true })}
              rows={6}
              className="web-input"
              style={{ resize: 'none', minHeight: 150 }}
            />
            {errors.description?.message && <div style={{ color: '#b00020' }}>{errors.description.message}</div>}
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" onClick={handleClose} disabled={isSubmitting} className="web-pill-btn web-pill-btn--outline-red">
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

