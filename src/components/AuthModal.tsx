import { useEffect, useState } from 'react';
import { AlertCircle, ShieldCheck, UserPlus, LogIn, X } from 'lucide-react';
import type { AuthUser } from '../types/auth';
import { formatCpf, isValidCpf, isValidEmail } from '../utils/pix';

export type AuthModalMode = 'login' | 'register' | 'admin-setup';

interface AuthModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  reasonMessage?: string | null;
  onClose: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
  onContinueAsGuest?: () => void;
}

interface AuthStatusResponse {
  adminConfigured: boolean;
  adminManagedByEnv: boolean;
  canClaimAdmin: boolean;
}

export function AuthModal({
  open,
  initialMode = 'login',
  reasonMessage = null,
  onClose,
  onAuthenticated,
  onContinueAsGuest,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [canClaimAdmin, setCanClaimAdmin] = useState(false);

  // Login fields
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regUsername, setRegUsername] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regCpf, setRegCpf] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // First-run admin setup fields
  const [setupUsername, setSetupUsername] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setError(null);
    let cancelled = false;

    void fetch('/api/auth/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AuthStatusResponse | null) => {
        if (!cancelled && data) {
          setCanClaimAdmin(Boolean(data.canClaimAdmin));
        }
      })
      .catch(() => {
        // Leave claim flag off on network errors
      });

    return () => {
      cancelled = true;
    };
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!loginUsername.trim() || !loginPassword) {
      setError('Informe seu usuário (ou e-mail) e senha.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername.trim(),
          password: loginPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token || !data?.user) {
        setError(data?.error || 'Não foi possível entrar. Verifique seus dados.');
        return;
      }
      setLoginPassword('');
      onAuthenticated(data.token as string, data.user as AuthUser);
    } catch {
      setError('Erro de conexão com o servidor. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (regUsername.trim().length < 3) {
      setError('Escolha um nome de usuário com pelo menos 3 caracteres.');
      return;
    }
    if (regName.trim().length < 3) {
      setError('Informe seu nome completo.');
      return;
    }
    if (!isValidEmail(regEmail)) {
      setError('Informe um e-mail válido.');
      return;
    }
    if (!isValidCpf(regCpf)) {
      setError('Informe um CPF válido (11 dígitos).');
      return;
    }
    if (regPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: regUsername.trim(),
          name: regName.trim(),
          email: regEmail.trim(),
          cpf: regCpf,
          password: regPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token || !data?.user) {
        setError(data?.error || 'Não foi possível concluir o cadastro.');
        return;
      }
      setRegPassword('');
      onAuthenticated(data.token as string, data.user as AuthUser);
    } catch {
      setError('Erro de conexão com o servidor. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (setupUsername.trim().length < 3) {
      setError('Escolha um usuário admin com pelo menos 3 caracteres.');
      return;
    }
    if (setupPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setError('As senhas digitadas não conferem.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/admin-setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: setupUsername.trim(),
          password: setupPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token || !data?.user) {
        setError(data?.error || 'Não foi possível configurar o acesso admin.');
        return;
      }
      setSetupPassword('');
      setSetupConfirmPassword('');
      setCanClaimAdmin(false);
      onAuthenticated(data.token as string, data.user as AuthUser);
    } catch {
      setError('Erro de conexão com o servidor. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1814]/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-[460px] overflow-y-auto rounded-xl border border-[#DFCFAE] bg-[#FAF1DC] p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="absolute top-4 right-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#5C5044] transition-colors hover:bg-[#EFE3C6] hover:text-[#1C1814]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-8">
          <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#8B5220]">
            Refúgio da Tia Rê
          </p>
          <h2
            id="auth-modal-title"
            className="mt-1 font-display text-2xl font-bold text-[#1C1814]"
          >
            {mode === 'login' && 'Entrar na sua conta'}
            {mode === 'register' && 'Criar conta de doador'}
            {mode === 'admin-setup' && 'Primeiro acesso admin'}
          </h2>
        </div>

        {reasonMessage && mode !== 'admin-setup' && (
          <div className="mt-4 rounded-md border border-[#E89B2D]/60 bg-[#FFFDF7] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C5044]">
            {reasonMessage}
          </div>
        )}

        {/* Tabs for Login / Register */}
        {mode !== 'admin-setup' && (
          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-lg border border-[#E2D6BC] bg-[#EFE3C6]/60 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-[#1C1814] shadow-sm'
                  : 'text-[#5C5044] hover:text-[#1C1814]'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md text-xs font-bold transition-colors ${
                mode === 'register'
                  ? 'bg-white text-[#1C1814] shadow-sm'
                  : 'text-[#5C5044] hover:text-[#1C1814]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Criar conta
            </button>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-username"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Usuário ou e-mail
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                placeholder="Ex.: insônia777 ou seu@email.com"
                value={loginUsername}
                onChange={(e) => {
                  setLoginUsername(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Senha
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/[0.08] px-3 py-2.5 text-xs leading-relaxed text-[#7C2D12]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#169C49] px-6 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.55)] transition-colors hover:bg-[#117F3B] disabled:opacity-60"
            >
              {isSubmitting ? 'Entrando...' : 'Entrar'}
            </button>

            {canClaimAdmin && (
              <div className="rounded-lg border border-[#E89B2D]/70 bg-[#FFFDF7] p-3.5 text-center">
                <p className="text-xs leading-relaxed text-[#5C5044]">
                  A conta de administrador ainda não foi criada neste ambiente.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('admin-setup');
                    setError(null);
                  }}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-[#8B5220] underline underline-offset-2 hover:text-[#6E3F16]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Configurar acesso admin agora
                </button>
              </div>
            )}
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} noValidate className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="reg-username"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Nome de usuário
              </label>
              <input
                id="reg-username"
                type="text"
                autoComplete="username"
                placeholder="Ex.: maria.silva"
                value={regUsername}
                onChange={(e) => {
                  setRegUsername(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-name"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Nome completo
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Ex.: Maria Oliveira"
                value={regName}
                onChange={(e) => {
                  setRegName(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                E-mail
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="voce@exemplo.com.br"
                value={regEmail}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-cpf"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                CPF
              </label>
              <input
                id="reg-cpf"
                type="text"
                inputMode="numeric"
                placeholder="000.000.000-00"
                value={regCpf}
                onChange={(e) => {
                  setRegCpf(formatCpf(e.target.value));
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 font-mono text-sm tabular-nums text-[#1C1814] placeholder:font-sans placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Senha (mínimo 6 caracteres)
              </label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                placeholder="Crie uma senha"
                value={regPassword}
                onChange={(e) => {
                  setRegPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/[0.08] px-3 py-2.5 text-xs leading-relaxed text-[#7C2D12]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#169C49] px-6 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.55)] transition-colors hover:bg-[#117F3B] disabled:opacity-60"
            >
              {isSubmitting ? 'Criando conta...' : 'Criar conta e continuar'}
            </button>
          </form>
        )}

        {onContinueAsGuest && mode !== 'admin-setup' && (
          <div className="mt-4 border-t border-[#E2D6BC] pt-4 text-center">
            <button
              type="button"
              onClick={onContinueAsGuest}
              className="flex h-11 w-full cursor-pointer items-center justify-center rounded-md border border-[#8B5220] bg-white px-4 text-xs font-bold text-[#8B5220] transition-colors hover:bg-[#8B5220] hover:text-white"
            >
              Doar sem criar cadastro ou login
            </button>
          </div>
        )}

        {mode === 'admin-setup' && (
          <form onSubmit={handleAdminSetup} noValidate className="mt-5 space-y-4">
            <p className="rounded-md border border-[#E2D6BC] bg-[#FFFDF7] px-3.5 py-2.5 text-xs leading-relaxed text-[#5C5044]">
              Defina uma única vez o usuário e a senha do painel administrativo. Depois de salvo, este formulário é bloqueado automaticamente.
            </p>

            <div>
              <label
                htmlFor="setup-admin-username"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Usuário administrador
              </label>
              <input
                id="setup-admin-username"
                type="text"
                autoComplete="username"
                placeholder="Ex.: insônia777"
                value={setupUsername}
                onChange={(e) => {
                  setSetupUsername(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="setup-admin-password"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Senha (mínimo 6 caracteres)
              </label>
              <input
                id="setup-admin-password"
                type="password"
                autoComplete="new-password"
                placeholder="Escolha uma senha forte"
                value={setupPassword}
                onChange={(e) => {
                  setSetupPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            <div>
              <label
                htmlFor="setup-admin-confirm"
                className="block text-xs font-semibold text-[#1C1814]"
              >
                Confirmar senha
              </label>
              <input
                id="setup-admin-confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Repita a senha"
                value={setupConfirmPassword}
                onChange={(e) => {
                  setSetupConfirmPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/[0.08] px-3 py-2.5 text-xs leading-relaxed text-[#7C2D12]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#8B5220] px-6 text-sm font-bold text-white transition-colors hover:bg-[#6E3F16] disabled:opacity-60"
            >
              {isSubmitting ? 'Salvando...' : 'Salvar acesso admin e entrar'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className="flex h-9 w-full cursor-pointer items-center justify-center text-xs font-semibold text-[#5C5044] hover:text-[#1C1814]"
            >
              Voltar para o login
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
