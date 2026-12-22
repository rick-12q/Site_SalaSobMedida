import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, MapPin, Phone, Mail, Clock } from 'lucide-react';
import type { SiteData } from '../types';

interface ContatoPageProps {
  site: SiteData;
  assuntoInicial?: string;
}

const AMBIENTES_OPCOES = [
  'Sala de Estar / Living',
  'Cozinha Planejada',
  'Dormitório / Suíte',
  'Escritório / Home Office',
  'Área Gourmet',
  'Banheiro / Lavabo',
  'Projeto Completo (Residência)',
];

export function ContatoPage({ site, assuntoInicial = '' }: ContatoPageProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [ambiente, setAmbiente] = useState(AMBIENTES_OPCOES[0]);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);

  useEffect(() => {
    if (assuntoInicial) {
      setMensagem(
        `Olá! Gostaria de solicitar informações e orçamento com referência em: ${assuntoInicial}.`
      );
      setEnviado(false);
    }
  }, [assuntoInicial]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !telefone.trim()) {
      setErro('Por favor, informe seu nome e telefone ou WhatsApp para contato.');
      return;
    }
    setErro('');
    setEnviado(true);
  };

  const whatsappLink = (() => {
    const texto = enviado
      ? `Olá, sou ${nome}. Tenho interesse em: ${ambiente}. ${mensagem}`.trim()
      : site.redesSociais.whatsappMensagem;
    return `https://wa.me/${site.whatsappNumero}?text=${encodeURIComponent(texto)}`;
  })();

  return (
    <div className="animate-page-enter pt-24 md:pt-28 pb-24 ambient-grid-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <header className="max-w-3xl space-y-4 mb-14">
          <p className="text-xs font-semibold tracking-wider text-accent">
            Atendimento & Agendamento
          </p>
          <h1 className="text-[clamp(2.4rem,4.6vw,4rem)] font-medium text-ink leading-[1.05]">
            Conte como imagina o seu espaço
          </h1>
          <p className="text-base text-ink-soft leading-relaxed">
            Envie uma mensagem para solicitar orçamento ou agendar uma visita ao
            nosso showroom no Centro de Sorocaba. Retornamos em horário
            comercial pelo canal de sua preferência.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Informações do Showroom */}
          <aside className="lg:col-span-5 glass-panel rounded-3xl p-7 sm:p-9 space-y-8">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-accent shrink-0 mt-0.5" strokeWidth={1.6} />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-ink">Endereço</h2>
                  <p className="text-sm text-ink-soft leading-relaxed">
                    {site.endereco.rua} — {site.endereco.bairro}
                    <br />
                    {site.endereco.cidade} · CEP {site.endereco.cep}
                  </p>
                  <a
                    href={site.endereco.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-accent pt-1 transition-colors"
                  >
                    Abrir no mapa <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-black/8">
                <Phone className="w-5 h-5 text-accent shrink-0 mt-0.5" strokeWidth={1.6} />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-ink">
                    Telefone & WhatsApp
                  </h2>
                  <p className="text-sm text-ink-soft tabular-nums">
                    {site.telefoneExibicao}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-black/8">
                <Mail className="w-5 h-5 text-accent shrink-0 mt-0.5" strokeWidth={1.6} />
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-ink">E-mail</h2>
                  <a
                    href={`mailto:${site.email}`}
                    className="text-sm text-ink-soft hover:text-accent transition-colors break-all"
                  >
                    {site.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-6 border-t border-black/8">
                <Clock className="w-5 h-5 text-accent shrink-0 mt-0.5" strokeWidth={1.6} />
                <div className="space-y-2 flex-1">
                  <h2 className="text-sm font-semibold text-ink">
                    Horário de Atendimento
                  </h2>
                  <div className="space-y-1.5 text-sm">
                    {site.horarios.map((h) => (
                      <div
                        key={h.dias}
                        className="flex flex-wrap justify-between gap-2 text-ink-soft"
                      >
                        <span>{h.dias}</span>
                        <span className="tabular-nums text-ink font-medium">
                          {h.horario}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors"
            >
              Conversar pelo WhatsApp
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </aside>

          {/* Formulário Frontend */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-7 sm:p-10">
            {enviado ? (
              <div className="py-10 space-y-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-accent mx-auto" strokeWidth={1.5} />
                <div className="space-y-2 max-w-md mx-auto">
                  <h2 className="text-3xl font-medium text-ink">
                    Solicitação preparada, {nome}
                  </h2>
                  <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                    Como este portfólio funciona exclusivamente no navegador,
                    você pode enviar os detalhes preenchidos diretamente pelo
                    nosso WhatsApp oficial para atendimento imediato.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors w-full sm:w-auto"
                  >
                    Enviar no WhatsApp
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setEnviado(false);
                      setNome('');
                      setEmail('');
                      setTelefone('');
                      setMensagem('');
                    }}
                    className="inline-flex items-center justify-center px-6 py-3.5 rounded-full border border-black/15 text-sm font-medium text-ink hover:border-accent transition-colors w-full sm:w-auto cursor-pointer"
                  >
                    Novo contato
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="space-y-1">
                  <h2 className="text-2xl sm:text-3xl font-medium text-ink">
                    Solicite um orçamento ou agende uma visita
                  </h2>
                  <p className="text-sm text-muted">
                    Campos marcados com * são obrigatórios.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="contato-nome"
                      className="block text-xs font-semibold text-ink"
                    >
                      Nome completo *
                    </label>
                    <input
                      id="contato-nome"
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Seu nome"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-white/85 border border-black/12 text-sm text-ink placeholder:text-muted/70 focus:border-accent transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contato-telefone"
                      className="block text-xs font-semibold text-ink"
                    >
                      Telefone / WhatsApp *
                    </label>
                    <input
                      id="contato-telefone"
                      type="tel"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      placeholder="(15) 99999-9999"
                      required
                      className="w-full px-4 py-3 rounded-xl bg-white/85 border border-black/12 text-sm text-ink placeholder:text-muted/70 focus:border-accent transition-colors tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="contato-email"
                      className="block text-xs font-semibold text-ink"
                    >
                      E-mail
                    </label>
                    <input
                      id="contato-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="voce@exemplo.com"
                      className="w-full px-4 py-3 rounded-xl bg-white/85 border border-black/12 text-sm text-ink placeholder:text-muted/70 focus:border-accent transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contato-ambiente"
                      className="block text-xs font-semibold text-ink"
                    >
                      Ambiente de interesse
                    </label>
                    <select
                      id="contato-ambiente"
                      value={ambiente}
                      onChange={(e) => setAmbiente(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/85 border border-black/12 text-sm text-ink focus:border-accent transition-colors"
                    >
                      {AMBIENTES_OPCOES.map((op) => (
                        <option key={op} value={op}>
                          {op}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contato-mensagem"
                    className="block text-xs font-semibold text-ink"
                  >
                    Conte um pouco sobre seu projeto
                  </label>
                  <textarea
                    id="contato-mensagem"
                    rows={5}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Previsão de entrega das chaves, metragem aproximada, acabamentos preferidos..."
                    className="w-full px-4 py-3 rounded-xl bg-white/85 border border-black/12 text-sm text-ink placeholder:text-muted/70 focus:border-accent transition-colors resize-y"
                  />
                </div>

                {erro && (
                  <p role="alert" className="text-sm font-medium text-[#9e3b2e]">
                    {erro}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-muted">
                    Sem envio de dados para servidores externos.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-obsidian text-white text-sm font-semibold hover:bg-accent transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Enviar mensagem
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
