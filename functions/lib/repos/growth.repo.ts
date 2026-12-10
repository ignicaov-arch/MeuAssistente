export interface TicketComboRow {
  id: string;
  user_id: string;
  main_procedure: string;
  patient_profile: string;
  goal: string;
  result_json: string;
  created_at: string;
}

export interface TrustedLinkRow {
  id: string;
  user_id: string;
  category: string;
  title: string;
  badge: string;
  url: string;
  notes: string | null;
  is_broken: number;
  updated_at: string;
}

export interface SupportTicketRow {
  id: string;
  user_id: string;
  category: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  trusted_link_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportMessageRow {
  id: string;
  ticket_id: string;
  sender_role: string;
  body: string;
  created_at: string;
}

const DEFAULT_SHOPEE_LINKS: Array<{ category: string; title: string; badge: string; url: string; notes: string }> = [
  { category: 'Seringas', title: 'Seringa Insulina 0,3mL 30UI Agulha Fixa 31G', badge: 'Shopee Oficial', url: 'https://shopee.com.br/search?keyword=seringa+0.3ml+31g', notes: 'Ideal para microdoses de toxina botulínica' },
  { category: 'Seringas', title: 'Seringa 0,5mL 50UI Sem Espaço Morto', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=seringa+0.5ml+50ui', notes: 'Precisão em pontos faciais' },
  { category: 'Seringas', title: 'Seringa 1mL 100UI Luer Lock / Fixa', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=seringa+1ml+100ui', notes: 'Padrão para diluição e aplicação' },
  { category: 'Agulhas', title: 'Agulha Ultrafina 32G 4mm Lebel / Meso', badge: 'Shopee Oficial', url: 'https://shopee.com.br/search?keyword=agulha+32g+4mm', notes: 'Menor dor na aplicação intradérmica' },
  { category: 'Cadeia Fria', title: 'Termômetro Digital Máxima e Mínima com Sonda', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=termometro+maxima+minima+geladeira', notes: 'Obrigatório para controle ANVISA 2°C a 8°C' },
  { category: 'Cadeia Fria', title: 'Bolsa Térmica Clínica + Gelo Reutilizável', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=bolsa+termica+gelo+vacina', notes: 'Transporte seguro de toxina' },
  { category: 'Insumos', title: 'Soro Fisiológico 0,9% Estéril Ampola 10mL', badge: 'Shopee Oficial', url: 'https://shopee.com.br/search?keyword=soro+fisiologico+0.9+ampola+10ml', notes: 'Reconstituição estéril de frascos' },
  { category: 'Biossegurança', title: 'Caixa Coletora Perfurocortante Descarpack 3L', badge: 'Shopee Oficial', url: 'https://shopee.com.br/search?keyword=descarpack+3l', notes: 'Descarte conforme normas sanitárias' },
  { category: 'Biossegurança', title: 'Luvas Nitrílicas Sem Pó Caixa 100un', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=luva+nitrilica+sem+po', notes: 'Hipoalergênica para procedimentos' },
  { category: 'Insumos', title: 'Lápis Dermatográfico Branco para Marcação', badge: 'Shopee Indicado', url: 'https://shopee.com.br/search?keyword=lapis+dermatografico+branco', notes: 'Marcação precisa dos pontos anatômicos' },
];

export async function listTicketCombos(db: D1Database, userId: string): Promise<TicketComboRow[]> {
  const { results } = await db.prepare('SELECT * FROM ticket_combos WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all<TicketComboRow>();
  return results;
}

export async function createTicketCombo(db: D1Database, userId: string, d: Omit<TicketComboRow, 'user_id'>): Promise<void> {
  await db.prepare(
    'INSERT INTO ticket_combos (id, user_id, main_procedure, patient_profile, goal, result_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  ).bind(d.id, userId, d.main_procedure, d.patient_profile, d.goal, d.result_json, d.created_at).run();
}

export async function deleteTicketCombo(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM ticket_combos WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function seedDefaultTrustedLinks(db: D1Database, userId: string, now: string): Promise<void> {
  const row = await db.prepare('SELECT COUNT(*) as total FROM trusted_links WHERE user_id = ?').bind(userId).first<{ total: number }>();
  if ((row?.total ?? 0) > 0) return;
  const stmts = DEFAULT_SHOPEE_LINKS.map((item) =>
    db.prepare('INSERT INTO trusted_links (id, user_id, category, title, badge, url, notes, is_broken, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)')
      .bind(crypto.randomUUID(), userId, item.category, item.title, item.badge, item.url, item.notes, now),
  );
  await db.batch(stmts);
}

export async function listTrustedLinks(db: D1Database, userId: string): Promise<TrustedLinkRow[]> {
  const { results } = await db.prepare('SELECT * FROM trusted_links WHERE user_id = ? ORDER BY category ASC, title ASC').bind(userId).all<TrustedLinkRow>();
  return results;
}

export async function createTrustedLink(db: D1Database, userId: string, d: Omit<TrustedLinkRow, 'user_id' | 'is_broken'>): Promise<void> {
  await db.prepare('INSERT INTO trusted_links (id, user_id, category, title, badge, url, notes, is_broken, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)')
    .bind(d.id, userId, d.category, d.title, d.badge, d.url, d.notes, d.updated_at).run();
}

export async function updateTrustedLinkBroken(db: D1Database, userId: string, id: string, isBroken: number, now: string): Promise<boolean> {
  const res = await db.prepare('UPDATE trusted_links SET is_broken = ?, updated_at = ? WHERE id = ? AND user_id = ?').bind(isBroken, now, id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function deleteTrustedLink(db: D1Database, userId: string, id: string): Promise<boolean> {
  const res = await db.prepare('DELETE FROM trusted_links WHERE id = ? AND user_id = ?').bind(id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listSupportTickets(db: D1Database, userId: string): Promise<SupportTicketRow[]> {
  const { results } = await db.prepare('SELECT * FROM support_tickets WHERE user_id = ? ORDER BY updated_at DESC').bind(userId).all<SupportTicketRow>();
  return results;
}

export async function createSupportTicket(db: D1Database, userId: string, d: Omit<SupportTicketRow, 'user_id'>): Promise<void> {
  await db.prepare(
    `INSERT INTO support_tickets (id, user_id, category, subject, description, priority, status, trusted_link_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(d.id, userId, d.category, d.subject, d.description, d.priority, d.status, d.trusted_link_id, d.created_at, d.updated_at).run();
}

export async function updateSupportTicketStatus(db: D1Database, userId: string, id: string, status: string, now: string): Promise<boolean> {
  const res = await db.prepare('UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?').bind(status, now, id, userId).run();
  return (res.meta.changes ?? 0) > 0;
}

export async function listSupportMessages(db: D1Database, userId: string, ticketId: string): Promise<SupportMessageRow[]> {
  const ticket = await db.prepare('SELECT id FROM support_tickets WHERE id = ? AND user_id = ?').bind(ticketId, userId).first<{ id: string }>();
  if (!ticket) return [];
  const { results } = await db.prepare('SELECT * FROM support_messages WHERE ticket_id = ? ORDER BY created_at ASC').bind(ticketId).all<SupportMessageRow>();
  return results;
}

export async function addSupportMessage(db: D1Database, userId: string, d: SupportMessageRow): Promise<boolean> {
  const ticket = await db.prepare('SELECT id FROM support_tickets WHERE id = ? AND user_id = ?').bind(d.ticket_id, userId).first<{ id: string }>();
  if (!ticket) return false;
  await db.batch([
    db.prepare('INSERT INTO support_messages (id, ticket_id, sender_role, body, created_at) VALUES (?, ?, ?, ?, ?)').bind(d.id, d.ticket_id, d.sender_role, d.body, d.created_at),
    db.prepare('UPDATE support_tickets SET updated_at = ? WHERE id = ? AND user_id = ?').bind(d.created_at, d.ticket_id, userId),
  ]);
  return true;
}
