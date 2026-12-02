import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { useSecureQuery } from '@/hooks/useSecureQuery';
import { useAcademicYears } from '@/hooks/useAcademicYears';
import { Award, Download, Eye, Loader2, Lock, Search } from 'lucide-react';
import { GraduatedStudentHistoryDialog, type GraduatedStudent } from '@/components/graduated/GraduatedStudentHistoryDialog';

interface SubjectRow {
  id: string;
  name: string;
}

export default function GraduatedStudentsPage() {
  const { user } = useAuth();
  const { fetchTable, query } = useSecureQuery();
  const { academicYears } = useAcademicYears();

  const [students, setStudents] = useState<GraduatedStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [search, setSearch] = useState('');

  const [viewingStudent, setViewingStudent] = useState<GraduatedStudent | null>(null);
  const [subjectMap, setSubjectMap] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    let active = true;
    const load = async () => {
      setLoading(true);
      const allGrad: GraduatedStudent[] = [];
      for (let from = 0; ; from += 1000) {
        const res = await query<GraduatedStudent>('students', {
          filters: { is_graduated: true },
          orderBy: { column: 'full_name', ascending: true },
          range: { from, to: from + 999 },
        });
        if (!active) return;
        const batch = res.success && res.data ? res.data : [];
        allGrad.push(...batch);
        if (batch.length < 1000) break;
      }
      const subjectsData = await fetchTable<SubjectRow>('subjects');
      if (!active) return;
      setStudents(allGrad);
      setSubjectMap(new Map((subjectsData || []).map((s) => [s.id, s.name])));
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [user, fetchTable, query]);

  const graduationYearOptions = useMemo(() => {
    const set = new Set<string>(academicYears);
    students.forEach((s) => { if (s.graduated_year) set.add(s.graduated_year); });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [academicYears, students]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (selectedYear !== 'all' && s.graduated_year !== selectedYear) return false;
      if (!q) return true;
      return (
        s.full_name.toLowerCase().includes(q) ||
        s.roll_number.toLowerCase().includes(q) ||
        (s.stream || '').toLowerCase().includes(q)
      );
    });
  }, [students, selectedYear, search]);

  const handleExport = () => {
    const rows = filteredStudents.map((s, idx) => ({
      '#': idx + 1,
      'Full Name': s.full_name,
      'Roll Number': s.roll_number,
      Class: s.class,
      Stream: s.stream || '-',
      Gender: s.gender || '-',
      'Graduation Year': s.graduated_year || '-',
      'Parent Name': s.parent_name || '-',
      'Parent Phone': s.parent_phone || '-',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Graduated Senior 4');
    XLSX.writeFile(wb, `graduated_senior4_${selectedYear}.xlsx`);
  };

  if (user && user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  const boys = filteredStudents.filter((s) => (s.gender || '').toLowerCase() === 'male').length;
  const girls = filteredStudents.filter((s) => (s.gender || '').toLowerCase() === 'female').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Award className="w-6 h-6 text-primary" />
              Graduated Senior 4
            </h1>
            <p className="text-muted-foreground">
              Archive of Senior 4 students who completed school by graduation year. Parent portal login is disabled for these accounts.
            </p>
          </div>
          <Button variant="outline" onClick={handleExport} disabled={filteredStudents.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{filteredStudents.length}</div>
              <p className="text-xs text-muted-foreground">
                Graduated Senior 4 ({selectedYear === 'all' ? 'All Years' : selectedYear})
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{boys} / {girls}</div>
              <p className="text-xs text-muted-foreground">Boys / Girls</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-2xl font-bold">{students.length}</div>
              <p className="text-xs text-muted-foreground">Total Archived Across All Years</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle>Graduated Students List</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search name, roll number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Graduation Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Graduation Years</SelectItem>
                  {graduationYearOptions.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="py-10 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                <p className="mt-2 text-sm text-muted-foreground">Loading graduated students...</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-10 text-center text-muted-foreground">
                No graduated Senior 4 students found for {selectedYear === 'all' ? 'any year' : selectedYear}.
                When you transition to a new academic year on the Academic Years page, Senior 4 students are moved here automatically.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Roll Number</TableHead>
                      <TableHead>Stream</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Graduation Year</TableHead>
                      <TableHead>Parent Login</TableHead>
                      <TableHead className="text-right">Records</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">
                          <button
                            type="button"
                            onClick={() => setViewingStudent(s)}
                            className="text-left text-primary hover:underline font-medium"
                          >
                            {s.full_name}
                          </button>
                        </TableCell>
                        <TableCell>{s.roll_number}</TableCell>
                        <TableCell>{s.stream || '-'}</TableCell>
                        <TableCell>{s.gender || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{s.graduated_year || '-'}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="gap-1 text-muted-foreground">
                            <Lock className="w-3 h-3" />
                            Disabled
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="outline" size="sm" onClick={() => setViewingStudent(s)}>
                            <Eye className="w-4 h-4 mr-1.5" />
                            View History
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <GraduatedStudentHistoryDialog
          student={viewingStudent}
          subjectMap={subjectMap}
          onClose={() => setViewingStudent(null)}
        />
      </div>
    </DashboardLayout>
  );
}