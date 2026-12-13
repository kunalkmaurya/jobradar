export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

export function emailLayout(title: string, body: string, footer: string) {
  return `<div style="margin:0;padding:32px 16px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172b4d"><div style="max-width:560px;margin:auto;background:#ffffff;border:1px solid #dfe5ee;border-radius:12px;overflow:hidden"><div style="padding:24px 28px;background:#0f2445;color:#ffffff"><strong style="font-size:18px;letter-spacing:1px">JOB RADAR</strong><p style="margin:8px 0 0;color:#a9c7f4;font-size:12px">${escapeHtml(title)}</p></div><div style="padding:28px;font-size:14px;line-height:1.7">${body}</div><div style="padding:18px 28px;border-top:1px solid #dfe5ee;color:#66758c;font-size:12px">${footer}</div></div></div>`;
}

export function emailButton(label: string, url: string) {
  return `<a href="${escapeHtml(url)}" style="display:inline-block;margin:12px 0;padding:11px 18px;border-radius:6px;background:#0c66e4;color:#ffffff;text-decoration:none;font-weight:700">${escapeHtml(label)}</a>`;
}
