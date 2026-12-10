export interface CommercialScript {
  id: string;
  category:
    | 'Agenda'
    | 'Aniversariantes'
    | 'Atendimento & Pix'
    | 'Confirmação 3 Etapas'
    | 'Recontatos'
    | 'Campanhas'
    | 'Grupo VIP';
  title: string;
  context: string;
  template: string;
}
