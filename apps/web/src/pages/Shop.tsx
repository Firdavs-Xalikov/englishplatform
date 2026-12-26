import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../lib/api';
import { Coins, ShoppingBag } from 'lucide-react';

const TYPE_ICONS: Record<string, string> = { OUTFIT: '👕', ACCESSORY: '🎩', PET: '🐾', DECORATION: '🏠', BOOST: '⚡', TITLE: '🏅', ITEM: '🎁' };

export function Shop() {
  const { t, i18n } = useTranslation();
  const qc = useQueryClient();
  const { data: items, isLoading } = useQuery({
    queryKey: ['shop-items', i18n.language],
    queryFn: async () => (await api.get('/content/shop/items', { params: { lang: i18n.language } })).data,
  });
  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: async () => (await api.get('/gamification/inventory')).data,
  });
  const { data: me } = useQuery({ queryKey: ['me'], queryFn: async () => (await api.get('/users/me')).data });
  const ownedIds = new Set((inventory ?? []).map((i: any) => i.itemId));
  const equippedIds = new Set((inventory ?? []).filter((i: any) => i.equipped).map((i: any) => i.itemId));

  const buy = useMutation({
    mutationFn: async (itemId: string) => api.post('/gamification/shop/buy', { itemId }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const equip = useMutation({
    mutationFn: async (itemId: string) => api.post(`/gamification/inventory/${itemId}/equip`),
    onSuccess: () => qc.invalidateQueries(),
  });

  if (isLoading) return <div className="text-center py-20 text-slate-400">{t('common.loading')}</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">{t('shopPage.title')}</h1>
          <p className="text-slate-500">{t('shopPage.subtitle')}</p>
        </div>
        <div className="badge bg-yellow-100 dark:bg-yellow-900/40 text-yellow-700 dark:text-yellow-300 px-4 py-2 text-lg font-bold flex items-center gap-2">
          <Coins size={18} /> {me?.coins ?? 0}
        </div>
      </div>

      {(!items || items.length === 0) ? (
        <div className="card p-10 text-center text-slate-400"><ShoppingBag className="mx-auto mb-2" />{t('common.loading')}</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item: any) => {
            const owned = ownedIds.has(item.id);
            const equipped = equippedIds.has(item.id);
            const afford = (me?.coins ?? 0) >= item.price;
            return (
              <div key={item.id} className="card p-5">
                <div className="text-4xl mb-2">{TYPE_ICONS[item.type] ?? '🎁'}</div>
                <div className="font-bold">{item.name}</div>
                <div className="text-sm text-slate-500 mb-3 min-h-[2.5rem]">{item.description}</div>
                {equipped ? (
                  <div className="btn-secondary w-full text-center opacity-60">{t('shopPage.equipped')}</div>
                ) : owned ? (
                  <button className="btn-secondary w-full" onClick={() => equip.mutate(item.id)}>{t('shopPage.equip')}</button>
                ) : (
                  <button className="btn-primary w-full" disabled={!afford || buy.isPending} onClick={() => buy.mutate(item.id)}>
                    <Coins size={16} /> {item.price} {t('common.coins')}
                  </button>
                )}
                {owned && !equipped && <div className="text-xs text-emerald-600 mt-1 text-center">{t('shopPage.owned')}</div>}
                {!owned && !afford && <div className="text-xs text-rose-500 mt-1 text-center">{t('shopPage.notEnough')}</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
