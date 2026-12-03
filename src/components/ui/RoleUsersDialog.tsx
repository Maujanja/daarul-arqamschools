import { useEffect, useState } from 'react';
import { Copy, Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { CarouselRole } from './RoleCarousel3D';

export interface UserRow {
  id: string;
  name: string;
  /** login name (username or e-mail) */
  username?: string;
  /** stored password; undefined = this role has no password */
  secret?: string | null;
  /** secondary line (class, department...) */
  subtitle?: string;
  lines?: { label: string; value: string }[];
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  role: CarouselRole | null;
  rows: UserRow[];
  query: string;
  onQuery: (q: string) => void;
  onAdd?: () => void;
  addLabel?: string;
}

async function copyText(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const i = document.createElement('input');
    i.value = text;
    document.body.appendChild(i);
    i.select();
    document.execCommand('copy');
    document.body.removeChild(i);
  }
  toast.success(message);
}

export function RoleUsersDialog({ open, onOpenChange, role, rows, query, onQuery, onAdd, addLabel }: Props) {
  const [showAll, setShowAll] = useState(false);
  const [shown, setShown] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (open) { setShowAll(false); setShown({}); }
  }, [open, role?.id]);

  if (!role) return null;
  const Icon = role.icon;
  const hasSecrets = rows.some((r) => r.secret !== undefined);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] w-[calc(100vw-1.5rem)] max-w-4xl flex-col gap-0 overflow-hidden p-0">
        {/* coloured header */}
        <div className="relative overflow-hidden p-5 pr-14 text-white sm:p-6 sm:pr-14" style={{ background: `linear-gradient(135deg, ${role.from}, ${role.via} 60%, ${role.to})` }}>
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.3), transparent 70%)' }} />
          <div className="relative flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/20 shadow-lg"><Icon className="h-6 w-6" /></div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="font-display text-xl font-extrabold text-white">{role.title}</DialogTitle>
                <span className="rounded-full border border-white/25 bg-black/20 px-2.5 py-0.5 text-xs font-bold">{role.count} Users</span>
              </div>
              <DialogDescription className="mt-0.5 text-xs font-medium text-white/80">{role.subtitle}</DialogDescription>
            </div>
          </div>
        </div>

        {/* tools */}
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-3.5 sm:px-6" style={{ background: role.tint, borderBottom: `1px solid ${role.solid}26` }}>
          <div className="relative min-w-[160px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search..." className="h-10 pl-9" />
          </div>
          {hasSecrets && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="flex h-10 items-center gap-2 rounded-xl border bg-card px-3.5 text-xs font-bold text-foreground shadow-sm transition hover:bg-muted"
              style={{ borderColor: `${role.solid}44` }}
            >
              {showAll ? <EyeOff className="h-4 w-4" style={{ color: role.solid }} /> : <Eye className="h-4 w-4" style={{ color: role.solid }} />}
              {showAll ? 'Hide all' : 'Show all'}
            </button>
          )}
          {onAdd && (
            <button
              type="button"
              onClick={onAdd}
              className="flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold text-white shadow-md transition hover:brightness-110"
              style={{ background: `linear-gradient(135deg, ${role.via}, ${role.to})` }}
            >
              <Plus className="h-4 w-4" /> {addLabel || 'Add'}
            </button>
          )}
        </div>

        {/* coloured user cards */}
        <div className="flex-1 overflow-auto px-5 py-4 sm:px-6" style={{ background: role.tint }}>
          {rows.length === 0 ? (
            <p className="py-12 text-center text-sm font-medium text-muted-foreground">No users found.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {rows.map((r) => {
                const visible = showAll || shown[r.id];
                const initials = r.name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                    style={{ background: `linear-gradient(135deg, ${role.tint2}, ${role.tint})`, border: `1px solid ${role.solid}40`, boxShadow: `0 8px 18px -14px ${role.solid}` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: `linear-gradient(135deg, ${role.from}, ${role.via})` }}>{initials || '?'}</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-extrabold text-card-foreground">{r.name}</p>
                        {r.subtitle && <p className="truncate text-xs font-medium text-muted-foreground">{r.subtitle}</p>}
                      </div>
                      <div className="flex shrink-0 gap-1">
                        {r.onView && <IconBtn label="View" onClick={r.onView}><Eye className="h-4 w-4" /></IconBtn>}
                        {r.onEdit && <IconBtn label="Edit" onClick={r.onEdit}><Pencil className="h-4 w-4" /></IconBtn>}
                        {r.onDelete && <IconBtn label="Delete" danger onClick={r.onDelete}><Trash2 className="h-4 w-4" /></IconBtn>}
                      </div>
                    </div>

                    {(r.username || r.secret !== undefined) && (
                      <div className="mt-3 space-y-2">
                        {r.username && (
                          <Chip label="Username">
                            <span className="truncate font-mono text-xs font-semibold" style={{ color: role.via }}>{r.username}</span>
                            <button type="button" aria-label="Copy username" onClick={() => copyText(r.username!, 'Username copied!')} className="text-muted-foreground transition hover:text-foreground"><Copy className="h-3.5 w-3.5" /></button>
                          </Chip>
                        )}
                        {r.secret !== undefined && (
                          <Chip label="Password">
                            {r.secret ? (
                              <>
                                <span className={`truncate font-mono text-xs ${visible ? 'font-semibold text-emerald-700' : 'tracking-widest text-muted-foreground'}`}>{visible ? r.secret : '•'.repeat(Math.min(r.secret.length, 12))}</span>
                                <span className="flex items-center gap-2">
                                  <button type="button" aria-label="Show or hide password" onClick={() => setShown((m) => ({ ...m, [r.id]: !m[r.id] }))} className="text-muted-foreground transition hover:text-foreground">{visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
                                  <button type="button" aria-label="Copy password" onClick={() => copyText(r.secret!, 'Password copied!')} className="text-muted-foreground transition hover:text-foreground"><Copy className="h-3.5 w-3.5" /></button>
                                </span>
                              </>
                            ) : (
                              <span className="text-xs font-semibold text-muted-foreground">Not set</span>
                            )}
                          </Chip>
                        )}
                      </div>
                    )}

                    {r.lines && r.lines.length > 0 && (
                      <div className="mt-3 space-y-0.5 border-t pt-2.5 text-xs text-muted-foreground" style={{ borderColor: `${role.solid}30` }}>
                        {r.lines.map((l) => (
                          <p key={l.label} className="truncate"><span className="font-bold text-card-foreground">{l.label}:</span> {l.value}</p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Chip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-card/80 px-3 py-2 ring-1 ring-black/5">
      <span className="w-[62px] shrink-0 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-2">{children}</div>
    </div>
  );
}

function IconBtn({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-lg bg-card/80 ring-1 ring-black/5 transition ${danger ? 'text-destructive hover:bg-destructive hover:text-white' : 'text-muted-foreground hover:bg-card hover:text-foreground'}`}
    >
      {children}
    </button>
  );
}
