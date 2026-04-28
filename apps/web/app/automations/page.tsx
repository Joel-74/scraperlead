import { BootstrapPage } from '../bootstrap-page';
import type { AutomationRuleSummary } from '@scraperlead/types';

export default function AutomationsPage() {
  return (
    <BootstrapPage
      endpoint="/automations"
      kind="collection"
      eyebrow="Automatizaciones"
      title="Reglas y secuencias"
      description="Base de automatizaciones para secuencias, follow-ups y respuestas condicionadas."
      renderItem={(item) => {
        const rule = item as AutomationRuleSummary;
        return [
          rule.name,
          `Trigger: ${rule.trigger}`,
          `Estado: ${rule.status} · Scope: ${rule.scope}`,
          rule.nextRunAt ? `Proxima ejecucion: ${new Date(rule.nextRunAt).toLocaleString('es-ES')}` : 'Sin proxima ejecucion',
        ];
      }}
    />
  );
}
