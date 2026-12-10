export type LeadQuestionType = 'text' | 'email' | 'tel' | 'select' | 'radio' | 'checkbox' | 'textarea';

export interface LeadQuestion {
  id: string;
  page: 1 | 2 | 3 | 4;
  label: string;
  type: LeadQuestionType;
  required: boolean;
  placeholder?: string;
  options?: readonly string[];
}

export interface LeadFormPageMeta {
  page: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
}

export const LEAD_FORM_PAGES: readonly LeadFormPageMeta[] = [
  { page: 1, title: 'Quem é você', subtitle: 'Seus dados básicos e atuação profissional' },
  { page: 2, title: 'Sua experiência com cursos', subtitle: 'Como você aprende e aplica hoje' },
  { page: 3, title: 'Suas dificuldades', subtitle: 'Onde estão os maiores gargalos do seu dia a dia' },
  { page: 4, title: 'Seu próximo passo', subtitle: 'O que faria mais diferença na sua rotina agora' },
];

export const LEAD_FORM_QUESTIONS: readonly LeadQuestion[] = [
  { id: 'q01_name', page: 1, label: 'Nome completo', type: 'text', required: true, placeholder: 'Seu nome completo' },
  { id: 'q02_whatsapp', page: 1, label: 'WhatsApp com DDD', type: 'tel', required: true, placeholder: '(00) 00000-0000' },
  { id: 'q03_email', page: 1, label: 'E-mail principal', type: 'email', required: true, placeholder: 'voce@exemplo.com' },
  { id: 'q04_state', page: 1, label: 'Estado (UF)', type: 'select', required: true, options: ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'] },
  { id: 'q05_profession', page: 1, label: 'Qual é a sua formação principal?', type: 'radio', required: true, options: ['Biomedicina', 'Farmácia', 'Enfermagem', 'Odontologia', 'Medicina', 'Fisioterapia', 'Estética e Cosmética', 'Estudante'] },
  { id: 'q06_practice_time', page: 1, label: 'Há quanto tempo atua na estética?', type: 'radio', required: true, options: ['Ainda estou me formando', 'Menos de 1 ano', '1 a 3 anos', 'Mais de 3 anos'] },
  { id: 'q07_clinic_status', page: 2, label: 'Como realiza seus atendimentos hoje?', type: 'radio', required: true, options: ['Consultório próprio', 'Sublocação de sala / coworking', 'Atendimento em clínica de terceiros', 'Ainda não comecei a atender'] },
  { id: 'q08_courses_done', page: 2, label: 'Quantos cursos de injetáveis já realizou?', type: 'radio', required: true, options: ['Nenhum ainda', '1 curso básico', '2 a 3 cursos', '4 ou mais cursos'] },
  { id: 'q09_course_gap', page: 2, label: 'O que sentiu falta nos cursos que já fez?', type: 'checkbox', required: false, options: ['Prática em diluição e seringas', 'Segurança em intercorrências', 'Precificação e lucro real', 'Vendas e captação de pacientes', 'Acompanhamento pós-curso'] },
  { id: 'q10_main_procedure', page: 2, label: 'Qual procedimento você mais realiza ou deseja dominar?', type: 'radio', required: true, options: ['Toxina Botulínica', 'Preenchimento com Ácido Hialurônico', 'Bioestimuladores de Colágeno', 'Skinbooster e Pele', 'Todos combinados'] },
  { id: 'q11_toxina_confidence', page: 2, label: 'Qual seu nível de segurança ao diluir e aplicar toxina?', type: 'radio', required: true, options: ['Iniciante (tenho insegurança)', 'Intermediário (preciso de mais precisão)', 'Avançado (busco otimizar gestão)'] },
  { id: 'q12_main_difficulty', page: 3, label: 'Qual é a sua maior dificuldade hoje?', type: 'radio', required: true, options: ['Atrair pacientes pagantes', 'Precificar sem medo e ter lucro', 'Insegurança clínica/técnica', 'Organizar agenda e retorno', 'Vender combos e aumentar ticket'] },
  { id: 'q13_pricing_method', page: 3, label: 'Como você define seus preços atualmente?', type: 'radio', required: true, options: ['Copio a concorrência', 'Calculo custo + margem fixa', 'Chuto um valor aproximado', 'Ainda não defini tabela'] },
  { id: 'q14_monthly_patients', page: 3, label: 'Média de pacientes atendidas por mês:', type: 'radio', required: true, options: ['0 a 5 pacientes', '6 a 15 pacientes', '16 a 30 pacientes', 'Mais de 30 pacientes'] },
  { id: 'q15_whatsapp_conversion', page: 3, label: 'Quando alguém pergunta o valor no WhatsApp, o que costuma acontecer?', type: 'radio', required: true, options: ['Visualiza e não responde', 'Acha caro e pede desconto', 'Agenda mas falta depois', 'Fecha bem na maioria das vezes'] },
  { id: 'q16_tools_used', page: 3, label: 'Como controla anamneses, frascos e caixa hoje?', type: 'radio', required: true, options: ['Papel e caderno', 'Planilhas soltas', 'Vários apps separados', 'Sistema integrado'] },
  { id: 'q17_desired_offer', page: 4, label: 'O que mais te ajudaria nos próximos 30 dias?', type: 'radio', required: true, options: ['Mentoria / Acompanhamento prático', 'Curso completo de Toxina + Gestão', 'Scripts e Campanhas prontas', 'Ferramenta completa de consultório'] },
  { id: 'q18_live_topics', page: 4, label: 'Quais temas você gostaria de ver em uma aula ao vivo?', type: 'checkbox', required: false, options: ['Diluição sem erro e risquinhos', 'Como lotar a agenda com campanhas', 'Precificação e taxas de cartão', 'Manejo de intercorrências', 'Anamnese que vende combos'] },
  { id: 'q19_investment_readiness', page: 4, label: 'Você pretende investir em capacitação ou estrutura nos próximos 60 dias?', type: 'radio', required: true, options: ['Sim, já estou buscando agora', 'Talvez, dependendo do formato', 'Apenas pesquisando por enquanto'] },
  { id: 'q20_open_goal', page: 4, label: 'Qual é o seu principal objetivo profissional este ano?', type: 'textarea', required: false, placeholder: 'Conte em poucas palavras onde você quer chegar...' },
  { id: 'q21_lgpd_consent', page: 4, label: 'Concordo com o tratamento dos meus dados conforme a Política de Privacidade (LGPD) para receber contato e materiais.', type: 'checkbox', required: true, options: ['Sim, concordo'] },
];
