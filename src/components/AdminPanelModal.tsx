import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { AdminOverviewResponse } from '../types/auth';
import { formatBRL } from '../utils/pix';

interface AdminPanelModalProps {
  open: boolean;
  token: string | null;
  adminUsername: string;
  onClose: () => void;
  onLogout: () => void;
}

type AdminTab = 'pix' | 'users';
type StatusFilter = 'all' | 'informou_pagamento' | 'pix_gerado';
type BulkConfirmTarget = 'all' | 'donations' | 'users' | null;

function formatDateTimePt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminPanelModal({
  open,
  token,
  adminUsername,
  onClose,
  onLogout,
}: AdminPanelModalProps) {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<AdminTab>('pix');
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [confirmRowId, setConfirmRowId] = useState<string | null>(null);
  const [confirmBulk, setConfirmBulk] = useState<BulkConfirmTarget>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Não foi possível carregar o painel.');
        return;
      }
      setData(json as AdminOverviewResponse);
    } catch {
      setError('Erro de conexão ao atualizar os registros.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!open || !token) return;
    void fetchOverview();
    const interval = window.setInterval(() => {
      void fetchOverview();
    }, 15000);
    return () => window.clearInterval(interval);
  }, [open, token, fetchOverview]);

  useEffect(() => {
    if (!open) {
      setConfirmRowId(null);
      setConfirmBulk(null);
      setNotice(null);
    }
  }, [open]);

  const handleDeleteDonation = async (id: string) => {
    if (!token) return;
    setDeletingKey(`donation:${id}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/donations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Não foi possível excluir o registro Pix.');
        return;
      }
      setConfirmRowId(null);
      setNotice('Registro Pix excluído com sucesso.');
      await fetchOverview();
    } catch {
      setError('Erro de conexão ao excluir o registro.');
    } finally {
      setDeletingKey(null);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!token) return;
    setDeletingKey(`user:${id}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Não foi possível excluir o usuário.');
        return;
      }
      setConfirmRowId(null);
      setNotice('Usuário excluído com sucesso.');
      await fetchOverview();
    } catch {
      setError('Erro de conexão ao excluir o usuário.');
    } finally {
      setDeletingKey(null);
    }
  };

  const handleBulkDelete = async (target: Exclude<BulkConfirmTarget, null>) => {
    if (!token) return;
    const endpoint =
      target === 'all'
        ? '/api/admin/records'
        : target === 'donations'
        ? '/api/admin/donations'
        : '/api/admin/users';

    setDeletingKey(`bulk:${target}`);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(endpoint, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error || 'Não foi possível limpar os registros.');
        return;
      }
      setConfirmBulk(null);
      setConfirmRowId(null);
      setNotice(
        target === 'all'
          ? 'Todos os registros Pix e usuários cadastrados foram excluídos. A conta admin foi mantida.'
          : target === 'donations'
          ? 'Todos os registros Pix foram excluídos.'
          : 'Todos os usuários cadastrados foram excluídos. A conta admin foi mantida.'
      );
      await fetchOverview();
    } catch {
      setError('Erro de conexão ao limpar os registros.');
    } finally {
      setDeletingKey(null);
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const donations = data?.donations ?? [];
  const filteredDonations = donations.filter((d) =>
    filter === 'all' ? true : d.status === filter
  );
  const users = data?.users ?? [];
  const hasAnyRecords = donations.length > 0 || users.length > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/70 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[960px] flex-col overflow-hidden rounded-xl border border-[#DFCFAE] bg-[#FBF2DA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFCFAE] bg-[#265833] px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F0A82E] text-[#1C1814]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="admin-panel-title"
                className="font-display text-xl font-bold leading-tight text-white"
              >
                Painel Administrativo
              </h2>
              <p className="text-xs text-white/80">
                Conectado como <strong className="text-white">{adminUsername}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchOverview()}
              disabled={loading}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-white/90 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/[0.08] px-3.5 py-2.5 text-xs text-[#7C2D12]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-4 flex items-center justify-between gap-3 rounded-md border border-[#159947]/30 bg-[#159947]/10 px-3.5 py-2.5 text-xs font-medium text-[#117F3B]"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {notice}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Fechar aviso"
                className="cursor-pointer rounded p-0.5 hover:bg-[#159947]/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {confirmBulk && (
            <div
              role="alertdialog"
              aria-label="Confirmar exclusão de registros"
              className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#9A3412]/35 bg-[#FFF5F0] px-4 py-3 text-xs text-[#7C2D12]"
            >
              <p className="leading-relaxed">
                {confirmBulk === 'all' && (
                  <>
                    Tem certeza que deseja excluir{' '}
                    <strong>todos os registros Pix e usuários cadastrados</strong>? A conta de administrador será mantida.
                  </>
                )}
                {confirmBulk === 'donations' && (
                  <>
                    Tem certeza que deseja excluir{' '}
                    <strong>todos os {donations.length} registros Pix</strong>?
                  </>
                )}
                {confirmBulk === 'users' && (
                  <>
                    Tem certeza que deseja excluir{' '}
                    <strong>todos os {users.length} usuários cadastrados</strong>? A conta de administrador será mantida.
                  </>
                )}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={deletingKey !== null}
                  onClick={() => void handleBulkDelete(confirmBulk)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#B91C1C] px-3 text-xs font-bold text-white transition-colors hover:bg-[#991B1B] disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deletingKey === `bulk:${confirmBulk}` ? 'Excluindo...' : 'Confirmar exclusão'}
                </button>
                <button
                  type="button"
                  disabled={deletingKey !== null}
                  onClick={() => setConfirmBulk(null)}
                  className="inline-flex h-8 cursor-pointer items-center rounded-md border border-[#DFCFAE] bg-white px-3 text-xs font-semibold text-[#5C5044] hover:text-[#1C1814] disabled:opacity-60"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {/* KPI cards */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-lg border border-[#E2D6BC] bg-[#FFFEFA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5044]">
                Pix gerados
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#8B5220]">
                {data?.summary.totalGeneratedCount ?? 0}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-[#5C5044]">
                {formatBRL(data?.summary.totalGeneratedAmount ?? 0, true)}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2D6BC] bg-[#FFFEFA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5044]">
                Informou pagamento
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#159947]">
                {data?.summary.totalConfirmedCount ?? 0}
              </p>
              <p className="mt-0.5 text-xs tabular-nums text-[#5C5044]">
                {formatBRL(data?.summary.totalConfirmedAmount ?? 0, true)}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2D6BC] bg-[#FFFEFA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5044]">
                Aguardando clique
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#B45309]">
                {Math.max(
                  0,
                  (data?.summary.totalGeneratedCount ?? 0) -
                    (data?.summary.totalConfirmedCount ?? 0)
                )}
              </p>
              <p className="mt-0.5 text-xs text-[#5C5044]">Sem confirmação ainda</p>
            </div>

            <div className="rounded-lg border border-[#E2D6BC] bg-[#FFFEFA] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5044]">
                Cadastros
              </p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#1C1814]">
                {data?.summary.totalUsers ?? 0}
              </p>
              <p className="mt-0.5 text-xs text-[#5C5044]">Contas de doadores</p>
            </div>
          </div>

          {/* Note about manual bank verification */}
          <p className="mt-4 rounded-md border border-[#E2D6BC] bg-[#FFFDF7] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C5044]">
            Todo Pix gerado no site e cada clique em{' '}
            <strong className="font-semibold text-[#1C1814]">“Já fiz a doação”</strong>{' '}
            aparecem aqui automaticamente. A conferência final do dinheiro continua sendo feita pelo comprovante ou extrato do recebedor.
          </p>

          {/* Navigation tabs & cleanup controls */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#DFCFAE] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setTab('pix');
                  setConfirmRowId(null);
                  setConfirmBulk(null);
                }}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-xs font-bold transition-colors ${
                  tab === 'pix'
                    ? 'bg-[#8B5220] text-white'
                    : 'bg-[#FFFEFA] text-[#5C5044] hover:text-[#1C1814]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                Registros Pix ({donations.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('users');
                  setConfirmRowId(null);
                  setConfirmBulk(null);
                }}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3.5 text-xs font-bold transition-colors ${
                  tab === 'users'
                    ? 'bg-[#8B5220] text-white'
                    : 'bg-[#FFFEFA] text-[#5C5044] hover:text-[#1C1814]'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Usuários ({users.length})
              </button>

              {hasAnyRecords && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRowId(null);
                    setConfirmBulk('all');
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[#9A3412]/35 bg-[#FFFEFA] px-3 text-xs font-bold text-[#9A3412] transition-colors hover:bg-[#9A3412] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Excluir registros
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {tab === 'pix' && (
                <>
                  {(
                    [
                      ['all', 'Todos'],
                      ['informou_pagamento', 'Informou pagamento'],
                      ['pix_gerado', 'Só gerou Pix'],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setFilter(value)}
                      className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        filter === value
                          ? 'border-[#159947] bg-[#159947]/10 text-[#117F3B]'
                          : 'border-[#E2D6BC] bg-[#FFFEFA] text-[#5C5044] hover:border-[#C99B58]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                  {donations.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmRowId(null);
                        setConfirmBulk('donations');
                      }}
                      className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#9A3412]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#9A3412] transition-colors hover:bg-[#FFF5F0]"
                    >
                      Limpar Pix
                    </button>
                  )}
                </>
              )}

              {tab === 'users' && users.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRowId(null);
                    setConfirmBulk('users');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#9A3412]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#9A3412] transition-colors hover:bg-[#FFF5F0]"
                >
                  Limpar usuários
                </button>
              )}
            </div>
          </div>

          {/* Pix table */}
          {tab === 'pix' && (
            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2D6BC] bg-[#FFFEFA]">
              {filteredDonations.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[#5C5044]">
                  Nenhum registro Pix encontrado ainda. Assim que um usuário cadastrado gerar um Pix, ele aparecerá aqui.
                </div>
              ) : (
                <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DAC0] bg-[#FAF1DC] text-[11px] font-bold uppercase tracking-wider text-[#5C5044]">
                      <th className="px-4 py-3">Data</th>
                      <th className="px-4 py-3">Doador</th>
                      <th className="px-4 py-3">Valor</th>
                      <th className="px-4 py-3">ID Pix</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Excluir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE5CF]">
                    {filteredDonations.map((d) => {
                      const isConfirming = confirmRowId === `donation:${d.id}`;
                      const isDeleting = deletingKey === `donation:${d.id}`;
                      return (
                        <tr key={d.id} className="hover:bg-[#FFFDF7]">
                          <td className="px-4 py-3 whitespace-nowrap text-[#5C5044] tabular-nums">
                            {formatDateTimePt(d.createdAt)}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#1C1814]">{d.donorName}</p>
                            <p className="text-[11px] text-[#5C5044]">
                              {d.userId === 'guest' ? (
                                <span className="font-semibold text-[#8B5220]">Sem cadastro</span>
                              ) : (
                                `@${d.username}`
                              )}{' '}
                              · {d.donorEmail}
                            </p>
                            <p className="font-mono text-[11px] text-[#7A6B5C]">
                              CPF {d.donorCpfMasked}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-display text-sm font-bold whitespace-nowrap tabular-nums text-[#8B5220]">
                            {formatBRL(d.amount, true)}
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#5C5044]">
                            {d.txId}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            {d.status === 'informou_pagamento' ? (
                              <span className="inline-flex items-center gap-1 rounded-sm bg-[#169C49]/15 px-2.5 py-1 text-[11px] font-bold text-[#117F3B]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Informou pagamento
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-sm bg-[#F0A82E]/25 px-2.5 py-1 text-[11px] font-bold text-[#8B5220]">
                                <Clock className="h-3.5 w-3.5" />
                                Pix gerado
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleDeleteDonation(d.id)}
                                  className="cursor-pointer rounded bg-[#B91C1C] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
                                >
                                  {isDeleting ? '...' : 'Confirmar'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmRowId(null)}
                                  className="cursor-pointer rounded border border-[#DFCFAE] bg-white px-2 py-1 text-[11px] font-semibold text-[#5C5044] hover:text-[#1C1814]"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmBulk(null);
                                  setConfirmRowId(`donation:${d.id}`);
                                }}
                                aria-label={`Excluir registro Pix ${d.txId}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#9A3412]/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#9A3412] transition-colors hover:bg-[#FFF5F0]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Excluir
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Users table */}
          {tab === 'users' && (
            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2D6BC] bg-[#FFFEFA]">
              {users.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[#5C5044]">
                  Nenhum usuário cadastrado ainda.
                </div>
              ) : (
                <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E6DAC0] bg-[#FAF1DC] text-[11px] font-bold uppercase tracking-wider text-[#5C5044]">
                      <th className="px-4 py-3">Cadastro</th>
                      <th className="px-4 py-3">Usuário</th>
                      <th className="px-4 py-3">Nome</th>
                      <th className="px-4 py-3">E-mail</th>
                      <th className="px-4 py-3">CPF</th>
                      <th className="px-4 py-3 text-right">Excluir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE5CF]">
                    {users.map((u) => {
                      const isConfirming = confirmRowId === `user:${u.id}`;
                      const isDeleting = deletingKey === `user:${u.id}`;
                      return (
                        <tr key={u.id} className="hover:bg-[#FFFDF7]">
                          <td className="px-4 py-3 whitespace-nowrap text-[#5C5044] tabular-nums">
                            {formatDateTimePt(u.createdAt)}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#8B5220]">
                            @{u.username}
                          </td>
                          <td className="px-4 py-3 text-[#1C1814]">{u.name}</td>
                          <td className="px-4 py-3 text-[#5C5044]">{u.email}</td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#5C5044]">
                            {u.cpfMasked}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleDeleteUser(u.id)}
                                  className="cursor-pointer rounded bg-[#B91C1C] px-2 py-1 text-[11px] font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
                                >
                                  {isDeleting ? '...' : 'Confirmar'}
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmRowId(null)}
                                  className="cursor-pointer rounded border border-[#DFCFAE] bg-white px-2 py-1 text-[11px] font-semibold text-[#5C5044] hover:text-[#1C1814]"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmBulk(null);
                                  setConfirmRowId(`user:${u.id}`);
                                }}
                                aria-label={`Excluir usuário ${u.username}`}
                                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#9A3412]/25 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#9A3412] transition-colors hover:bg-[#FFF5F0]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Excluir
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {data && !data.adminManagedByEnv && (
            <p className="mt-4 text-[11px] leading-relaxed text-[#7A6B5C]">
              Dica: antes de publicar definitivamente, defina as variáveis{' '}
              <code className="rounded bg-[#EFE3C6] px-1 py-0.5 font-mono text-[#1C1814]">
                ADMIN_USERNAME
              </code>{' '}
              e{' '}
              <code className="rounded bg-[#EFE3C6] px-1 py-0.5 font-mono text-[#1C1814]">
                ADMIN_PASSWORD
              </code>{' '}
              nas configurações de Secrets.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
