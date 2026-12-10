export interface CampaignEntry {
  id: string;
  month: number;
  monthLabel: string;
  title: string;
  theme: string;
  objective: string;
  targetAudience: string;
  offerIdea: string;
  phases: readonly {
    phase: string;
    days: string;
    focus: string;
  }[];
  checklist: readonly string[];
}

export interface CalendarScheduleItem {
  id: string;
  month: number;
  startDay: number;
  endDay: number;
  campaignId: string;
  phaseLabel: string;
  colorToken: 'rose' | 'amber' | 'emerald' | 'indigo' | 'violet';
  contentByDay: readonly {
    dayLabel: string;
    channel: 'Instagram' | 'Grupo VIP' | 'WhatsApp 1-a-1' | 'Presencial';
    action: string;
  }[];
}
