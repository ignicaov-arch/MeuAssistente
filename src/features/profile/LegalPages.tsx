import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';

export function PrivacidadePage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] px-4 py-10">
      <div className="max-w-3xl mx-auto glass-card p-6 sm:p-10 space-y-6">
        <Link
          to="/acesso"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft width={16} height={16} className="shrink-0" />
          Voltar
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--sage-soft)] text-[var(--sage)] flex items-center justify-center">
            <ShieldCheck width={20} height={20} className="shrink-0" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Política de Privacidade (LGPD)
          </h1>
        </div>

        <p className="text-sm text-[var(--muted)] leading-relaxed">
          O MeuAssistente trata dados pessoais e registros clínicos com base na
          Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e no Marco Civil da
          Internet (Lei nº 12.965/2014).
        </p>

        <section className="space-y-2 text-sm text-[var(--ink)] leading-relaxed">
          <h2 className="font-semibold text-base">
            1. Coleta e Minimização de Dados
          </h2>
          <p className="text-[var(--muted)]">
            Coletamos apenas as informações necessárias para autenticação segura
            por cookie HttpOnly, gestão de agenda, prontuário clínico, controle
            financeiro e captação de leads autorizados.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--ink)] leading-relaxed">
          <h2 className="font-semibold text-base">
            2. Direitos do Titular (Art. 18 da LGPD)
          </h2>
          <p className="text-[var(--muted)]">
            Em Perfil, você pode exportar todos os seus dados em formato JSON a
            qualquer momento ou solicitar a exclusão definitiva da sua conta e
            registros vinculados com um clique.
          </p>
        </section>

        <section className="space-y-2 text-sm text-[var(--ink)] leading-relaxed">
          <h2 className="font-semibold text-base">
            3. Segurança e Retenção
          </h2>
          <p className="text-[var(--muted)]">
            Senhas são armazenadas com hash criptográfico e sessões utilizam
            tokens assinados em cookies seguros. Logs de acesso são mantidos
            pelo prazo legal mínimo aplicável.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermosPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] px-4 py-10">
      <div className="max-w-3xl mx-auto glass-card p-6 sm:p-10 space-y-6">
        <Link
          to="/acesso"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft width={16} height={16} className="shrink-0" />
          Voltar
        </Link>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--blush-soft)] text-[var(--blush)] flex items-center justify-center">
            <FileText width={20} height={20} className="shrink-0" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold">
            Termos de Uso
          </h1>
        </div>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="font-semibold text-base">
            1. Finalidade da Plataforma
          </h2>
          <p className="text-[var(--muted)]">
            O MeuAssistente é uma ferramenta de apoio à gestão clínica,
            financeira e estratégica para profissionais e estudantes da área de
            estética. Cálculos e protocolos devem ser validados pelo
            profissional habilitado responsável pelo atendimento.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="font-semibold text-base">
            2. Responsabilidade sobre Prontuários e Leads
          </h2>
          <p className="text-[var(--muted)]">
            O usuário titular da conta é o controlador dos dados inseridos de
            seus pacientes e leads, comprometendo-se a utilizá-los em
            conformidade com a LGPD e com as normas de seu conselho de classe.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed">
          <h2 className="font-semibold text-base">
            3. Cancelamento e Portabilidade
          </h2>
          <p className="text-[var(--muted)]">
            O cancelamento e a exclusão definitiva da conta podem ser feitos a
            qualquer momento diretamente na página de Perfil, sem burocracia.
          </p>
        </section>
      </div>
    </div>
  );
}
