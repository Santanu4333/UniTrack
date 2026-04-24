import { NextResponse } from 'next/server';
import { createServiceRoleSupabaseClient } from '@/lib/supabaseServer';
import { requireAdmin } from '@/lib/routeGuards';

type NotificationType = 'announcement' | 'alert' | 'reminder' | 'info' | 'credentials';
type NotificationRecipients = 'All Students' | 'All Teachers' | 'All Users' | 'Specific Section';

function isNotificationType(value: string): value is NotificationType {
  return ['announcement', 'alert', 'reminder', 'info', 'credentials'].includes(value);
}

function isRecipientType(value: string): value is NotificationRecipients {
  return ['All Students', 'All Teachers', 'All Users', 'Specific Section'].includes(value);
}

export async function GET() {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const serviceSupabase = createServiceRoleSupabaseClient();
    const { data, error } = await serviceSupabase
      .from('notifications')
      .select('id, title, content, type, recipients, status, created_at, sent_at, section_id, sections(name)')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        {
          error:
            error.message.includes('notifications')
              ? 'Notifications table is missing. Run the production SQL migration before using this page.'
              : error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ notifications: data ?? [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load notifications.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const adminCheck = await requireAdmin();
  if ('error' in adminCheck && adminCheck.error) {
    return adminCheck.error;
  }

  try {
    const body = await request.json();
    const mode = String(body.mode ?? 'create');
    const serviceSupabase = createServiceRoleSupabaseClient();

    if (mode === 'resend') {
      const notificationId = String(body.notificationId ?? '').trim();
      if (!notificationId) {
        return NextResponse.json({ error: 'Notification id is required.' }, { status: 400 });
      }

      const { data: existing, error: fetchError } = await serviceSupabase
        .from('notifications')
        .select('title, content, type, recipients, section_id')
        .eq('id', notificationId)
        .single();

      if (fetchError || !existing) {
        return NextResponse.json({ error: 'Notification not found.' }, { status: 404 });
      }

      const { data, error } = await serviceSupabase
        .from('notifications')
        .insert([
          {
            ...existing,
            created_by: adminCheck.userId,
            status: 'sent',
            sent_at: new Date().toISOString(),
          },
        ])
        .select('id, title, content, type, recipients, status, created_at, sent_at, section_id, sections(name)')
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({ notification: data }, { status: 201 });
    }

    const title = String(body.title ?? '').trim();
    const content = String(body.content ?? '').trim();
    const type = String(body.type ?? '');
    const recipients = String(body.recipients ?? '');
    const sectionId = String(body.sectionId ?? '').trim();

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required.' }, { status: 400 });
    }

    if (!isNotificationType(type)) {
      return NextResponse.json({ error: 'Invalid notification type.' }, { status: 400 });
    }

    if (!isRecipientType(recipients)) {
      return NextResponse.json({ error: 'Invalid recipients option.' }, { status: 400 });
    }

    if (recipients === 'Specific Section' && !sectionId) {
      return NextResponse.json({ error: 'A section is required for section-specific notifications.' }, { status: 400 });
    }

    const { data, error } = await serviceSupabase
      .from('notifications')
      .insert([
        {
          title,
          content,
          type,
          recipients,
          section_id: recipients === 'Specific Section' ? sectionId : null,
          status: 'sent',
          created_by: adminCheck.userId,
          sent_at: new Date().toISOString(),
        },
      ])
      .select('id, title, content, type, recipients, status, created_at, sent_at, section_id, sections(name)')
      .single();

    if (error) {
      return NextResponse.json(
        {
          error:
            error.message.includes('notifications')
              ? 'Notifications table is missing. Run the production SQL migration before using this page.'
              : error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ notification: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create notification.' },
      { status: 500 }
    );
  }
}
