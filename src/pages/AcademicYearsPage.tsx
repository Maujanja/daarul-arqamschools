import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useSecureData } from '@/hooks/useSecureData';
import { useSecureQuery } from '@/hooks/useSecureQuery';
import { toast } from 'sonner';
import { Plus, Calendar, Star, Trash2, ArrowRight, GraduationCap, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';

interface AcademicYear {
  id: string;
  year_name: string;
  is_current: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
}

interface TransitionRecord {
  id: string;
  from_year: string;
  to_year: string;
  promoted_count: number;
  graduated_count: number;
  teacher_assignments_copied: number;
  teacher_students_mapped: number;
  performed_by: string | null;
  created_at: string;
}

interface TransitionPreview {
  alreadyTransitioned: boolean;
  summary: {
    fromYear: string;
    toYear: string;
    totalToPromote: number;
    totalToGraduate: number;
    teacherAssignmentsToCopy: number;
    byClass: Array<{ fromClass: string; toClass: string; count: number }>;
  };
}

function parseYearStart(yearName: string): number {
  const match = /^(\d{4})-(\d{4})$/.exec(yearName.trim());
  return match ? Number(match[1]) : 0;
}

export default function AcademicYearsPage() {
  const { user } = useAuth();
  const { insert, update, remove } = useSecureData();
  const { fetchTable } = useSecureQuery();
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [transitions, setTransitions] = useState<TransitionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newYear, setNewYear] = useState({
    year_name: '',
    start_date: '',
    end_date: '',
  });
  const [transitionOpen, setTransitionOpen] = useState(false);
  const [transitionTarget, setTransitionTarget] = useState<AcademicYear | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [preview, setPreview] = useState<TransitionPreview | null>(null);
  const [executing, setExecuting] = useState(false);

  const currentYearObj = academicYears.find((y) => y.is_current) || null;

  const fetchAcademicYears = async () => {
    setLoading(true);
    const [yearsData, transitionsData] = await Promise.all([
      fetchTable<AcademicYear>('academic_years', undefined, { orderBy: { column: 'year_name', ascending: false } }),
      fetchTable<TransitionRecord>('academic_year_transitions', undefined, { orderBy: { column: 'created_at', ascending: false } }),
    ]);
    setAcademicYears(yearsData || []);
    setTransitions(transitionsData || []);
    setLoading(false);
  };

  useEffect(() => {
    if (user) fetchAcademicYears();
  }, [user]);

  const handleAddYear = async () => {
    if (!newYear.year_name.trim()) {
      toast.error('Please enter a year name (e.g., 2026-2027)');
      return;
    }

    const yearPattern = /^\d{4}-\d{4}$/;
    if (!yearPattern.test(newYear.year_name.trim())) {
      toast.error('Year must be in format YYYY-YYYY (e.g., 2026-2027)');
      return;
    }

    const res = await insert('academic_years', {
      year_name: newYear.year_name.trim(),
      start_date: newYear.start_date || null,
      end_date: newYear.end_date || null,
      is_current: false,
    });

    if (!res.success) {
      toast.error(res.error || 'Failed to add academic year');
    } else {
      toast.success('Academic year added successfully');
      setNewYear({ year_name: '', start_date: '', end_date: '' });
      setIsDialogOpen(false);
      fetchAcademicYears();
    }
  };

  const switchCurrentYearOnly = async (yearId: string) => {
    for (const y of academicYears) {
      if (y.is_current && y.id !== yearId) {
        await update('academic_years', { is_current: false }, { id: y.id });
      }
    }
    const res = await update('academic_years', { is_current: true }, { id: yearId });
    if (!res.success) {
      toast.error(res.error || 'Failed to set current year');
    } else {
      toast.success('Current academic year updated');
      fetchAcademicYears();
    }
  };

  const handleSetCurrent = async (target: AcademicYear) => {
    const fromYear = currentYearObj?.year_name;
    const isForward = fromYear && parseYearStart(target.year_name) > parseYearStart(fromYear);
    const alreadyDone = isForward && transitions.some((t) => t.from_year === fromYear && t.to_year === target.year_name);

    if (isForward && !alreadyDone) {
      setTransitionTarget(target);
      setPreview(null);
      setTransitionOpen(true);
      setPreviewLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('academic-year-transition', {
          body: {
            action: 'preview',
            fromYear,
            toYear: target.year_name,
            sessionToken: user?.notificationToken,
          },
        });
        if (error || !data?.success) {
          toast.error(data?.error || error?.message || 'Failed to load promotion preview');
          setTransitionOpen(false);
        } else {
          setPreview(data);
        }
      } finally {
        setPreviewLoading(false);
      }
      return;
    }

    await switchCurrentYearOnly(target.id);
  };

  const handleExecuteTransition = async () => {
    if (!currentYearObj || !transitionTarget) return;
    setExecuting(true);
    try {
      const { data, error } = await supabase.functions.invoke('academic-year-transition', {
        body: {
          action: 'execute',
          fromYear: currentYearObj.year_name,
          toYear: transitionTarget.year_name,
          sessionToken: user?.notificationToken,
          performedBy: user?.name || 'Admin',
        },
      });
      if (error || !data?.success) {
        toast.error(data?.error || error?.message || 'Academic year transition failed');
      } else {
        const r = data.result;
        toast.success(
          `Switched to ${r.toYear}: ${r.promotedCount} students promoted, ${r.graduatedCount} Senior 4 graduated, ${r.teacherAssignmentsCopied} teacher assignments rolled over.`,
        );
        setTransitionOpen(false);
        fetchAcademicYears();
      }
    } finally {
      setExecuting(false);
    }
  };

  const handleDelete = async (yearId: string, yearName: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete ${yearName}?`);
    if (!confirmed) return;

    const res = await remove('academic_years', { id: yearId });
    if (!res.success) {
      toast.error(res.error || 'Failed to delete academic year');
    } else {
      toast.success('Academic year deleted');
      fetchAcademicYears();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Academic Years</h1>
            <p className="text-muted-foreground">Manage academic years for the school system</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add New Year
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Academic Year</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="year_name">Year Name *</Label>
                  <Input
                    id="year_name"
                    placeholder="e.g., 2025-2026"
                    value={newYear.year_name}
                    onChange={(e) => setNewYear({ ...newYear, year_name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start_date">Start Date</Label>
                    <Input
                      id="start_date"
                      type="date"
                      value={newYear.start_date}
                      onChange={(e) => setNewYear({ ...newYear, start_date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={newYear.end_date}
                      onChange={(e) => setNewYear({ ...newYear, end_date: e.target.value })}
                    />
                  </div>
                </div>
                <Button onClick={handleAddYear} className="w-full">
                  Add Academic Year
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              All Academic Years
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="mt-2 text-muted-foreground">Loading...</p>
              </div>
            ) : academicYears.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No academic years found. Add one to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Year</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {academicYears.map((year) => (
                    <TableRow key={year.id}>
                      <TableCell className="font-medium">{year.year_name}</TableCell>
                      <TableCell>
                        {year.is_current ? (
                          <Badge className="bg-primary">
                            <Star className="w-3 h-3 mr-1" />
                            Current
                          </Badge>
                        ) : (
                          <Badge variant="outline">Archived</Badge>
                        )}
                      </TableCell>
                      <TableCell>{year.start_date || '-'}</TableCell>
                      <TableCell>{year.end_date || '-'}</TableCell>
                      <TableCell className="text-right space-x-2">
                        {!year.is_current && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetCurrent(year)}
                          >
                            Set as Current
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(year.id, year.year_name)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {transitions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Completed Year Transitions & Promotions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transition</TableHead>
                    <TableHead>Promoted</TableHead>
                    <TableHead>Senior 4 Graduated</TableHead>
                    <TableHead>Teacher Assignments</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transitions.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">
                        {t.from_year} <ArrowRight className="inline w-3.5 h-3.5 mx-1" /> {t.to_year}
                      </TableCell>
                      <TableCell>{t.promoted_count}</TableCell>
                      <TableCell>{t.graduated_count}</TableCell>
                      <TableCell>{t.teacher_assignments_copied}</TableCell>
                      <TableCell>{new Date(t.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        <Dialog open={transitionOpen} onOpenChange={setTransitionOpen}>
          <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                Start New Academic Year ({currentYearObj?.year_name} → {transitionTarget?.year_name})
              </DialogTitle>
            </DialogHeader>
            {previewLoading ? (
              <div className="py-10 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                <p className="mt-2 text-sm text-muted-foreground">Calculating class promotions and graduations...</p>
              </div>
            ) : preview ? (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border p-3 text-center">
                    <div className="text-2xl font-bold text-primary">{preview.summary.totalToPromote}</div>
                    <div className="text-xs text-muted-foreground">Students to Promote</div>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <div className="text-2xl font-bold text-amber-500">{preview.summary.totalToGraduate}</div>
                    <div className="text-xs text-muted-foreground">Senior 4 Graduating</div>
                  </div>
                  <div className="rounded-lg border p-3 text-center">
                    <div className="text-2xl font-bold">{preview.summary.teacherAssignmentsToCopy}</div>
                    <div className="text-xs text-muted-foreground">Teacher Assignments</div>
                  </div>
                </div>

                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    What happens automatically:
                  </p>
                  <ul className="list-disc pl-5 space-y-0.5 text-muted-foreground">
                    <li>All active students move to the next class (e.g., Baby Class → Kindergarten I, Kindergarten II → Primary 1, Primary 7 → Senior 1, Senior 1 → Senior 2).</li>
                    <li>Senior 4 students move to <strong>Graduated Senior 4 ({preview.summary.fromYear})</strong> and their parent login access is disabled.</li>
                    <li>Teachers keep their assigned class &amp; subject and automatically receive the incoming students for {preview.summary.toYear}. Baby Class starts empty until new students are admitted.</li>
                    <li>Heads of School automatically see only students now in their section.</li>
                  </ul>
                </div>

                <div className="max-h-56 overflow-y-auto rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>From Class</TableHead>
                        <TableHead>To Class</TableHead>
                        <TableHead className="text-right">Students</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {preview.summary.byClass.map((row) => (
                        <TableRow key={`${row.fromClass}-${row.toClass}`}>
                          <TableCell className="font-medium">{row.fromClass}</TableCell>
                          <TableCell>{row.toClass}</TableCell>
                          <TableCell className="text-right">{row.count}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
                  <Button variant="outline" onClick={() => setTransitionOpen(false)} disabled={executing}>
                    Cancel
                  </Button>
                  <Button onClick={handleExecuteTransition} disabled={executing}>
                    {executing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Promote Students &amp; Switch to {transitionTarget?.year_name}
                  </Button>
                </div>
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
