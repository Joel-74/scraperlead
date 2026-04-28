import { BootstrapPage } from '../bootstrap-page';
import type { EmailThreadSummary } from '@scraperlead/types';

export default function InboxPage() {
  return (
    <BootstrapPage
      endpoint="/inbox/threads"
      kind="collection"
      eyebrow="Inbox"
      title="Conversaciones y replies"
      description="Threading, respuesta IA y composer base para evolucionar al inbox completo."
      renderItem={(item) => {
        const thread = item as EmailThreadSummary;
        return [
          `${thread.leadDomain} · ${thread.subject}`,
          thread.preview,
          `Estado: ${thread.status} · No leidos: ${thread.unreadCount}`,
          `Ultimo mensaje: ${new Date(thread.lastMessageAt).toLocaleString('es-ES')}`,
        ];
      }}
    />
  );
}
