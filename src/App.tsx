
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

type Complaint = {
  id: string;
  reference_code: string;
  title: string;
  description: string;
  category: string;
  status: string;
  created_at: string;
};

type ComplaintUpdate = {
  id: string;
  complaint_id: string;
  admin_id: string;
  status: string | null;
  remark: string | null;
  created_at: string;
};

type CivicEvidence = {
  id: string;
  title: string;
  description: string;
  category: string;
  source_url: string | null;
  file_path: string | null;
  status: 'pending' | 'verified' | 'rejected';
  review_notes: string | null;
  submitted_by: string;
  created_at: string;
};

type CivicProject = {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  budget: number | null;
  progress: number;
  status: 'planned' | 'in_progress' | 'completed' | 'on_hold';
  start_date: string | null;
  expected_end_date: string | null;
  created_at: string;
};

const modules = [
  {
    id: 'govmetrix',
    name: 'GOVMETRIX',
    title: 'Government Performance Analytics',
    icon: '📊',
    color: '#268fff',
    description: 'Explore public performance indicators, governance data and accountability metrics.'
  },
  {
    id: 'connect',
    name: 'CIVITAS CONNECT',
    title: 'Citizen Engagement',
    icon: '🤝',
    color: '#21cf91',
    description: 'Submit civic complaints, track their progress and engage with public services.'
  },
  {
    id: 'insight',
    name: 'CIVITAS INSIGHT',
    title: 'AI Civic Intelligence',
    icon: '🧠',
    color: '#9b79ff',
    description: 'Understand civic issues through AI-powered insights and analysis.'
  },
  {
    id: 'projects',
    name: 'CIVITAS PROJECTS',
    title: 'Public Project Monitoring',
    icon: '🏗️',
    color: '#f5a34c',
    description: 'Explore public projects, milestones and their implementation progress.'
  },
  {
    id: 'veritas',
    name: 'CIVITAS VERITAS',
    title: 'Evidence-Based Verification',
    icon: '🔎',
    color: '#21d6ce',
    description: 'Organize supporting evidence and review civic information responsibly.'
  }
];

const adminModule = {
  id: 'admin',
  name: 'CIVITAS ADMIN',
  title: 'Administration Dashboard',
  icon: '🛡️',
  color: '#f5bd50',
  description: 'Manage and review citizen complaints.'
};

const statuses = [
  'submitted',
  'under_review',
  'in_progress',
  'resolved',
  'rejected'
];

export default function App() {
  const [activeModule, setActiveModule] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [showAuth, setShowAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('General');
  const [complaintDescription, setComplaintDescription] = useState('');
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [complaintLoading, setComplaintLoading] = useState(false);
  const [complaintSaving, setComplaintSaving] = useState(false);

  const [adminComplaints, setAdminComplaints] = useState<Complaint[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminSavingId, setAdminSavingId] = useState<string | null>(null);
  const [complaintUpdates, setComplaintUpdates] = useState<Record<string, ComplaintUpdate[]>>({});
  const [adminRemarks, setAdminRemarks] = useState<Record<string, string>>({});
  const [remarkSavingId, setRemarkSavingId] = useState<string | null>(null);
  const [updatesLoading, setUpdatesLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [projects, setProjects] = useState<CivicProject[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectSaving, setProjectSaving] = useState(false);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDepartment, setProjectDepartment] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectBudget, setProjectBudget] = useState('');
  const [projectProgress, setProjectProgress] = useState('0');
  const [projectStatus, setProjectStatus] = useState<CivicProject['status']>('planned');
  const [projectStartDate, setProjectStartDate] = useState('');
  const [projectEndDate, setProjectEndDate] = useState('');
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const [evidenceItems, setEvidenceItems] = useState<CivicEvidence[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);
  const [evidenceSaving, setEvidenceSaving] = useState(false);
  const [evidenceTitle, setEvidenceTitle] = useState('');
  const [evidenceDescription, setEvidenceDescription] = useState('');
  const [evidenceCategory, setEvidenceCategory] = useState('Public Works');
  const [evidenceSourceUrl, setEvidenceSourceUrl] = useState('');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidenceReviewNotes, setEvidenceReviewNotes] = useState<Record<string, string>>({});
  const [evidenceReviewingId, setEvidenceReviewingId] = useState<string | null>(null);

  const [govComplaints, setGovComplaints] = useState<Complaint[] | null>(null);
  const [govProjects, setGovProjects] = useState<CivicProject[]>([]);
  const [govLoading, setGovLoading] = useState(false);
  const [govError, setGovError] = useState('');
  const [govComplaintUpdates, setGovComplaintUpdates] = useState<ComplaintUpdate[]>([]);
  const [govHistoryError, setGovHistoryError] = useState('');
  const [insightQuestion, setInsightQuestion] = useState('');
  const [insightAnswer, setInsightAnswer] = useState('');

  const isAdmin = user?.app_metadata?.role === 'admin';

  const loadComplaintUpdates = async (complaintIds: string[]) => {
    if (complaintIds.length === 0) {
      setComplaintUpdates({});
      return;
    }

    setUpdatesLoading(true);

    const { data, error } = await supabase
      .from('complaint_updates')
      .select('id, complaint_id, admin_id, status, remark, created_at')
      .in('complaint_id', complaintIds)
      .order('created_at', { ascending: true });

    if (error) {
      setMessage(`Unable to load complaint history: ${error.message}`);
    } else {
      const grouped: Record<string, ComplaintUpdate[]> = {};
      (data ?? []).forEach((update) => {
        const item = update as ComplaintUpdate;
        if (!grouped[item.complaint_id]) grouped[item.complaint_id] = [];
        grouped[item.complaint_id].push(item);
      });
      setComplaintUpdates(grouped);
    }

    setUpdatesLoading(false);
  };

  const loadComplaints = async (currentUser: User) => {
    setComplaintLoading(true);

    const { data, error } = await supabase
      .from('complaints')
      .select('id, reference_code, title, description, category, status, created_at')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      const rows = (data ?? []) as Complaint[];
      setComplaints(rows);
      await loadComplaintUpdates(rows.map((complaint) => complaint.id));
    }

    setComplaintLoading(false);
  };

  const loadAdminComplaints = async () => {
    setAdminLoading(true);
    setMessage('');

    const { data, error } = await supabase
      .from('complaints')
      .select('id, reference_code, title, description, category, status, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      const rows = (data ?? []) as Complaint[];
      setAdminComplaints(rows);
      await loadComplaintUpdates(rows.map((complaint) => complaint.id));
    }

    setAdminLoading(false);
  };

  const loadProjects = async () => {
    setProjectsLoading(true);
    const { data, error } = await supabase
      .from('civitas_projects')
      .select('id, title, department, location, description, budget, progress, status, start_date, expected_end_date, created_at')
      .order('created_at', { ascending: false });
    if (error) {
      setMessage(`Unable to load projects: ${error.message}`);
    } else {
      setProjects((data ?? []) as CivicProject[]);
    }
    setProjectsLoading(false);
  };

  const loadGovmetrix = async () => {
    setGovLoading(true);
    setGovError('');

    const projectRequest = supabase
      .from('civitas_projects')
      .select('id, title, department, location, description, budget, progress, status, start_date, expected_end_date, created_at')
      .order('created_at', { ascending: false });

    const complaintRequest = user
      ? (isAdmin
          ? supabase.from('complaints').select('id, reference_code, title, description, category, status, created_at').order('created_at', { ascending: false })
          : supabase.from('complaints').select('id, reference_code, title, description, category, status, created_at').eq('user_id', user.id).order('created_at', { ascending: false }))
      : null;

    const [projectResult, complaintResult] = await Promise.all([
      projectRequest,
      complaintRequest ?? Promise.resolve({ data: null, error: null })
    ]);

    if (projectResult.error) {
      setGovError(`Unable to load project analytics: ${projectResult.error.message}`);
    } else {
      setGovProjects((projectResult.data ?? []) as CivicProject[]);
    }

    if (!user) {
      setGovComplaints(null);
      setGovComplaintUpdates([]);
      setGovHistoryError('');
    } else if (complaintResult.error) {
      setGovError(current => current ? `${current} | Unable to load complaint analytics: ${complaintResult.error!.message}` : `Unable to load complaint analytics: ${complaintResult.error!.message}`);
      setGovComplaints([]);
      setGovComplaintUpdates([]);
    } else {
      const complaintRows = (complaintResult.data ?? []) as Complaint[];
      setGovComplaints(complaintRows);
      setGovComplaintUpdates([]);
      setGovHistoryError('');
      if (complaintRows.length > 0) {
        const { data: historyRows, error: historyError } = await supabase
          .from('complaint_updates')
          .select('id, complaint_id, admin_id, status, remark, created_at')
          .in('complaint_id', complaintRows.map(complaint => complaint.id))
          .order('created_at', { ascending: true });
        if (historyError) {
          setGovHistoryError(`Resolution-time data is unavailable: ${historyError.message}`);
        } else {
          setGovComplaintUpdates((historyRows ?? []) as ComplaintUpdate[]);
        }
      }
    }

    setGovLoading(false);
  };

  const downloadGovmetrixCsv = () => {
    const rows: string[][] = [['Section', 'Name', 'Value', 'Details']];
    const complaintsForReport = govComplaints ?? [];
    rows.push(['Summary', 'Total complaints in current access scope', String(complaintsForReport.length), isAdmin ? 'Administrator-visible records' : 'Signed-in user records']);
    rows.push(['Summary', 'Projects recorded', String(govProjects.length), 'Records returned by current database permissions']);
    const statusCounts = ['submitted', 'under_review', 'in_progress', 'resolved', 'rejected'];
    statusCounts.forEach(status => rows.push(['Complaint status', status, String(complaintsForReport.filter(c => (c.status || '').trim().toLowerCase() === status).length), '']));
    const trendNow = new Date();
    for (let offset = 5; offset >= 0; offset -= 1) {
      const monthDate = new Date(trendNow.getFullYear(), trendNow.getMonth() - offset, 1);
      const monthKey = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}`;
      const monthCount = complaintsForReport.filter(c => {
        if (!c.created_at) return false;
        const date = new Date(c.created_at);
        return Number.isFinite(date.getTime()) && `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` === monthKey;
      }).length;
      rows.push(['Monthly complaint trend', monthKey, String(monthCount), 'Based on created_at']);
    }
    const resolvedDurations = complaintsForReport.flatMap(complaint => {
      const resolvedUpdate = govComplaintUpdates.find(update => update.complaint_id === complaint.id && (update.status || '').trim().toLowerCase() === 'resolved');
      if (!resolvedUpdate || !complaint.created_at) return [];
      const start = new Date(complaint.created_at).getTime();
      const end = new Date(resolvedUpdate.created_at).getTime();
      return Number.isFinite(start) && Number.isFinite(end) && end >= start ? [(end - start) / 86400000] : [];
    });
    rows.push(['Resolution analytics', 'Average recorded resolution time (days)', resolvedDurations.length ? (resolvedDurations.reduce((sum, days) => sum + days, 0) / resolvedDurations.length).toFixed(1) : 'Unavailable', `${resolvedDurations.length} complaints with resolution history`]);
    complaintsForReport.forEach(c => rows.push(['Complaint record', c.reference_code || c.id, c.status || 'unknown', `${c.title || ''} | ${c.category || 'Unspecified'} | ${c.created_at || ''}`]));
    govProjects.forEach(project => rows.push(['Project record', project.title, `${project.progress}%`, `${project.department} | ${project.location} | ${project.status} | ${project.expected_end_date || ''}`]));
    const departmentGroups = govProjects.reduce<Record<string, CivicProject[]>>((groups, project) => {
      const department = project.department?.trim() || 'Unspecified';
      if (!groups[department]) groups[department] = [];
      groups[department].push(project);
      return groups;
    }, {});
    Object.entries(departmentGroups).forEach(([department, records]) => {
      const average = records.reduce((sum, project) => sum + Math.min(100, Math.max(0, Number(project.progress) || 0)), 0) / records.length;
      rows.push(['Department project performance', department, `${Math.round(average)}% average progress`, `${records.length} projects; ${records.filter(project => project.status === 'completed').length} marked completed`]);
    });
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `civitas-govmetrix-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const printGovmetrixReport = () => {
    window.print();
  };

  const handleProjectSubmit = async () => {
    if (!user || !isAdmin) {
      setMessage('Only an authorized admin can add projects.');
      return;
    }
    if (!projectTitle.trim() || !projectDepartment.trim() || !projectLocation.trim() || !projectDescription.trim()) {
      setMessage('Please complete the project title, department, location and description.');
      return;
    }
    const progress = Number(projectProgress);
    const budget = projectBudget.trim() ? Number(projectBudget) : null;
    if (!Number.isInteger(progress) || progress < 0 || progress > 100 || (budget !== null && (!Number.isFinite(budget) || budget < 0))) {
      setMessage('Enter a valid budget and progress from 0 to 100.');
      return;
    }
    setProjectSaving(true);
    setMessage('');
    const projectValues = {
      title: projectTitle.trim(), department: projectDepartment.trim(),
      location: projectLocation.trim(), description: projectDescription.trim(),
      budget, progress, status: projectStatus,
      start_date: projectStartDate || null,
      expected_end_date: projectEndDate || null,
      updated_at: new Date().toISOString()
    };
    const result = editingProjectId
      ? await supabase.from('civitas_projects').update(projectValues).eq('id', editingProjectId)
      : await supabase.from('civitas_projects').insert({ ...projectValues, created_by: user.id });
    if (result.error) {
      setMessage(`Unable to save project: ${result.error.message}`);
    } else {
      const wasEditing = Boolean(editingProjectId);
      setProjectTitle(''); setProjectDepartment(''); setProjectLocation('');
      setProjectDescription(''); setProjectBudget(''); setProjectProgress('0');
      setProjectStatus('planned'); setProjectStartDate(''); setProjectEndDate('');
      setEditingProjectId(null);
      setMessage(wasEditing ? 'Project updated successfully.' : 'Project added successfully.');
      await loadProjects();
    }
    setProjectSaving(false);
  };

  const handleProjectProgress = async (projectId: string, progress: number) => {
    if (!user || !isAdmin) return;
    const nextStatus: CivicProject['status'] = progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'planned';
    const { error } = await supabase.from('civitas_projects')
      .update({ progress, status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', projectId);
    if (error) setMessage(`Unable to update project: ${error.message}`);
    else { setMessage('Project progress updated.'); await loadProjects(); }
  };

  const handleEditProject = (project: CivicProject) => {
    if (!isAdmin) return;
    setEditingProjectId(project.id);
    setProjectTitle(project.title);
    setProjectDepartment(project.department);
    setProjectLocation(project.location);
    setProjectDescription(project.description);
    setProjectBudget(project.budget === null ? '' : String(project.budget));
    setProjectProgress(String(project.progress));
    setProjectStatus(project.status);
    setProjectStartDate(project.start_date ?? '');
    setProjectEndDate(project.expected_end_date ?? '');
    setMessage('Editing project. Make changes in the form above and save.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProjectStatus = async (projectId: string, status: CivicProject['status']) => {
    if (!user || !isAdmin) return;
    const { error } = await supabase.from('civitas_projects')
      .update({ status, updated_at: new Date().toISOString() }).eq('id', projectId);
    if (error) setMessage(`Unable to update project status: ${error.message}`);
    else { setMessage('Project status updated successfully.'); await loadProjects(); }
  };

  const loadEvidence = async () => {
    if (!user) return;
    setEvidenceLoading(true);
    let query = supabase.from('civitas_evidence')
      .select('id, title, description, category, source_url, file_path, status, review_notes, submitted_by, created_at')
      .order('created_at', { ascending: false });
    if (!isAdmin) query = query.eq('submitted_by', user.id);
    const { data, error } = await query;
    if (error) setMessage(`Unable to load evidence: ${error.message}`);
    else setEvidenceItems((data ?? []) as CivicEvidence[]);
    setEvidenceLoading(false);
  };

  const handleEvidenceSubmit = async () => {
    if (!user) { setShowAuth(true); setMessage('Please login to submit evidence.'); return; }
    if (!evidenceTitle.trim() || !evidenceDescription.trim()) {
      setMessage('Please enter an evidence title and description.'); return;
    }
    if (evidenceSourceUrl.trim()) {
      try { new URL(evidenceSourceUrl.trim()); } catch { setMessage('Please enter a valid source URL.'); return; }
    }
    if (evidenceFile && evidenceFile.size > 10 * 1024 * 1024) {
      setMessage('Please choose a file smaller than 10 MB.'); return;
    }
    setEvidenceSaving(true); setMessage('');
    let filePath: string | null = null;
    try {
      if (evidenceFile) {
        const safeName = evidenceFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        filePath = `${user.id}/${crypto.randomUUID()}-${safeName}`;
        const { error: uploadError } = await supabase.storage.from('civitas-evidence')
          .upload(filePath, evidenceFile, { upsert: false });
        if (uploadError) throw uploadError;
      }
      const { error } = await supabase.from('civitas_evidence').insert({
        title: evidenceTitle.trim(), description: evidenceDescription.trim(),
        category: evidenceCategory, source_url: evidenceSourceUrl.trim() || null,
        file_path: filePath, submitted_by: user.id
      });
      if (error) {
        if (filePath) await supabase.storage.from('civitas-evidence').remove([filePath]);
        throw error;
      }
      setEvidenceTitle(''); setEvidenceDescription(''); setEvidenceCategory('Public Works');
      setEvidenceSourceUrl(''); setEvidenceFile(null);
      const fileInput = document.getElementById('civitas-evidence-file') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
      setMessage('Evidence submitted successfully and is pending review.');
      await loadEvidence();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to submit evidence.');
    } finally { setEvidenceSaving(false); }
  };

  const handleEvidenceReview = async (item: CivicEvidence, status: CivicEvidence['status']) => {
    if (!user || !isAdmin) return;
    setEvidenceReviewingId(item.id); setMessage('');
    const { error } = await supabase.from('civitas_evidence').update({
      status, review_notes: (evidenceReviewNotes[item.id] ?? '').trim() || null,
      reviewed_by: user.id, updated_at: new Date().toISOString()
    }).eq('id', item.id);
    if (error) setMessage(`Unable to review evidence: ${error.message}`);
    else { setMessage('Evidence review saved.'); await loadEvidence(); }
    setEvidenceReviewingId(null);
  };

  const openEvidenceFile = async (path: string) => {
    const { data, error } = await supabase.storage.from('civitas-evidence').createSignedUrl(path, 60);
    if (error || !data?.signedUrl) { setMessage(`Unable to open evidence file: ${error?.message ?? 'Link unavailable'}`); return; }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (activeModule === 'projects') {
      loadProjects();
    }

    if (activeModule === 'govmetrix' || activeModule === 'insight') {
      loadGovmetrix();
      if (activeModule === 'insight') {
        setInsightQuestion('');
        setInsightAnswer('');
      }
    }

    if (user && activeModule === 'veritas') {
      loadEvidence();
    }

    if (user && activeModule === 'connect') {
      loadComplaints(user);
    }

    if (user && isAdmin && activeModule === 'admin') {
      loadAdminComplaints();
    }

    if (!user) {
      setComplaints([]);
      setAdminComplaints([]);
      setComplaintUpdates({});
      setAdminRemarks({});
    }
  }, [user, activeModule]);

  const generateInsightReport = () => {
    const complaintRows = govComplaints ?? [];
    const categoryCounts = complaintRows.reduce<Record<string, number>>((counts, item) => {
      const category = item.category?.trim() || 'Unspecified';
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    }, {});
    const topCategory = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0];
    const unresolved = complaintRows.filter(item => !['resolved', 'rejected'].includes((item.status || '').toLowerCase())).length;
    const resolved = complaintRows.filter(item => (item.status || '').toLowerCase() === 'resolved').length;
    const onHold = govProjects.filter(project => project.status === 'on_hold').length;
    const incompleteProjects = govProjects.filter(project => project.status !== 'completed').length;
    const averageProgress = govProjects.length
      ? Math.round(govProjects.reduce((sum, project) => sum + Math.min(100, Math.max(0, Number(project.progress) || 0)), 0) / govProjects.length)
      : null;
    const question = insightQuestion.trim().toLowerCase();
    let answer = '';
    if (question) {
      if (/project|yojana|work|construction|progress/.test(question)) {
        answer = `Project analysis: ${govProjects.length} project record(s) are visible in the current database access scope. ${averageProgress === null ? 'Average progress is unavailable because no project records are present.' : `Average recorded progress is ${averageProgress}%.`} ${onHold} project(s) are marked on hold and ${incompleteProjects} are not marked completed. These are database records, not independently verified field conditions.`;
      } else if (/category|issue|problem|complaint|shikayat|samasy/.test(question)) {
        answer = `Complaint analysis: ${complaintRows.length} complaint record(s) are visible to this account. ${topCategory ? `The most frequent recorded category is ${topCategory[0]} (${topCategory[1]} record(s)).` : 'There is not enough complaint category data to identify a leading category.'} ${unresolved} complaint(s) are not marked resolved or rejected; ${resolved} are marked resolved.`;
      } else {
        answer = `Current data snapshot: ${complaintRows.length} complaint(s) and ${govProjects.length} project(s) are visible in this account's access scope. ${topCategory ? `Most frequent complaint category: ${topCategory[0]} (${topCategory[1]}).` : 'Complaint category analysis is unavailable.'} ${averageProgress === null ? 'Project progress average is unavailable.' : `Average recorded project progress: ${averageProgress}%.`} Try asking about complaints, categories, project progress, or projects.`;
      }
    } else {
      answer = `CIVITAS data snapshot: ${complaintRows.length} complaint(s) and ${govProjects.length} project(s) are currently visible. ${topCategory ? `Most frequent complaint category: ${topCategory[0]} (${topCategory[1]} record(s)).` : 'No complaint category leader can be identified from the available data.'} ${resolved} complaint(s) are marked resolved and ${unresolved} remain in another status. ${averageProgress === null ? 'No project progress average is available.' : `Average recorded project progress: ${averageProgress}%.`} ${onHold} project(s) are marked on hold.`;
    }
    setInsightAnswer(answer);
  };

  const handleAuth = async () => {
    setMessage('');

    if (!email.trim() || !password) {
      setMessage('Please enter your email and password.');
      return;
    }

    if (password.length < 6) {
      setMessage('Password must contain at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) throw error;

        if (!data.session) {
          setMessage('Account created! Please check your email and confirm your account before logging in.');
        } else {
          setMessage('Account created successfully!');
          setShowAuth(false);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        setMessage('Login successful!');
        setShowAuth(false);
        setPassword('');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintSubmit = async () => {
    if (!user) {
      setShowAuth(true);
      setMessage('Please login to submit a complaint.');
      return;
    }

    if (!complaintTitle.trim() || !complaintDescription.trim()) {
      setMessage('Please fill in the title and description.');
      return;
    }

    setComplaintSaving(true);
    setMessage('');

    try {
      const referenceCode = `CIV-${Date.now().toString(36).toUpperCase()}`;

      const { error } = await supabase.from('complaints').insert({
        reference_code: referenceCode,
        user_id: user.id,
        title: complaintTitle.trim(),
        description: complaintDescription.trim(),
        category: complaintCategory
      });

      if (error) throw error;

      setComplaintTitle('');
      setComplaintDescription('');
      setComplaintCategory('General');
      setMessage(`Complaint submitted successfully! Reference: ${referenceCode}`);

      await loadComplaints(user);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to submit complaint.');
    } finally {
      setComplaintSaving(false);
    }
  };

  const handleStatusUpdate = async (complaintId: string, newStatus: string) => {
    if (!user || !isAdmin) {
      setMessage('Only an authorized admin can update complaint status.');
      return;
    }

    setAdminSavingId(complaintId);
    setMessage('');

    const { error } = await supabase
      .from('complaints')
      .update({ status: newStatus })
      .eq('id', complaintId);

    if (error) {
      setMessage(error.message);
    } else {
      const { error: historyError } = await supabase
        .from('complaint_updates')
        .insert({
          complaint_id: complaintId,
          admin_id: user.id,
          status: newStatus,
          remark: null
        });

      if (historyError) {
        setMessage(`Status changed, but history could not be saved: ${historyError.message}`);
      } else {
        setMessage('Complaint status and history updated successfully.');
      }

      await loadAdminComplaints();
    }

    setAdminSavingId(null);
  };

  const handleAddRemark = async (complaintId: string) => {
    if (!user || !isAdmin) {
      setMessage('Only an authorized admin can add remarks.');
      return;
    }

    const remark = (adminRemarks[complaintId] ?? '').trim();
    if (!remark) {
      setMessage('Please write a remark before saving.');
      return;
    }

    setRemarkSavingId(complaintId);
    setMessage('');

    const { error } = await supabase
      .from('complaint_updates')
      .insert({
        complaint_id: complaintId,
        admin_id: user.id,
        status: null,
        remark
      });

    if (error) {
      setMessage(error.message);
    } else {
      setAdminRemarks((current) => ({ ...current, [complaintId]: '' }));
      setMessage('Admin remark saved successfully.');
      await loadComplaintUpdates(adminComplaints.map((complaint) => complaint.id));
    }

    setRemarkSavingId(null);
  };

  const renderComplaintUpdates = (complaintId: string) => {
    const updates = complaintUpdates[complaintId] ?? [];

    if (updatesLoading && updates.length === 0) {
      return <p style={{ color: '#8193ad', fontSize: 13 }}>Loading history...</p>;
    }

    if (updates.length === 0) {
      return <p style={{ color: '#8193ad', fontSize: 13 }}>No updates recorded yet.</p>;
    }

    return (
      <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
        {updates.map((update) => (
          <div key={update.id} style={{
            borderLeft: '3px solid #50aaff',
            padding: '8px 12px',
            background: '#101f38',
            borderRadius: 6
          }}>
            {update.status && (
              <p style={{ color: '#50aaff', fontSize: 13, fontWeight: 700 }}>
                Status changed to: {update.status.replace(/_/g, ' ').toUpperCase()}
              </p>
            )}
            {update.remark && (
              <p style={{ color: '#d5dfef', lineHeight: 1.6 }}>
                Admin remark: {update.remark}
              </p>
            )}
            <p style={{ color: '#8193ad', fontSize: 11, marginTop: 5 }}>
              {new Date(update.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    );
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    setUser(null);
    setActiveModule(null);
    setShowAuth(false);
    setShowNotifications(false);
    setMessage('You have logged out successfully.');
  };

  const notifications = complaints.flatMap((complaint) =>
    (complaintUpdates[complaint.id] ?? []).map((update) => ({
      ...update,
      complaintTitle: complaint.title,
      referenceCode: complaint.reference_code
    }))
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const selected = activeModule === 'admin'
    ? adminModule
    : modules.find(m => m.id === activeModule);

  const cardStyle = {
    padding: 20,
    border: '1px solid #405675',
    borderRadius: 12,
    background: '#0b1730'
  };

  const inputStyle = {
    width: '100%',
    padding: 13,
    marginBottom: 18,
    borderRadius: 8,
    border: '1px solid #405675',
    background: '#0b1730',
    color: 'white',
    boxSizing: 'border-box' as const
  };

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-mark">C</span>
          CIVITAS
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <>
              <span style={{ color: '#b8c7df', fontSize: 12 }}>
                {user.email}
              </span>

              <button
                className="nav-button"
                onClick={async () => {
                  const nextOpen = !showNotifications;
                  setShowNotifications(nextOpen);
                  if (nextOpen) {
                    await loadComplaints(user);
                  }
                }}
              >
                🔔 Notifications
                {notifications.length > 0 ? ` (${notifications.length})` : ''}
              </button>

              {isAdmin && (
                <button
                  className="nav-button"
                  onClick={() => {
                    setActiveModule('admin');
                    setMessage('');
                  }}
                >
                  🛡️ Admin
                </button>
              )}

              <button className="nav-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="nav-button"
              onClick={() => {
                setShowAuth(!showAuth);
                setMessage('');
              }}
            >
              {showAuth ? 'Close' : 'Login / Sign Up'}
            </button>
          )}

          <button className="nav-button" onClick={() => setActiveModule(null)}>
            {activeModule ? '← Home' : 'Explore Platform'}
          </button>
        </div>
      </nav>

      {user && showNotifications && (
        <section style={{
          maxWidth: 1100,
          margin: '18px auto',
          padding: '0 5%'
        }}>
          <div style={{
            background: '#12243d',
            border: '1px solid #405675',
            borderRadius: 14,
            padding: 22
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap'
            }}>
              <h2>🔔 Notifications</h2>
              <button
                className="secondary-button"
                onClick={() => setShowNotifications(false)}
              >
                Close
              </button>
            </div>

            <p style={{ color: '#b8c7df', marginTop: 8, marginBottom: 16 }}>
              Updates and remarks from CIVITAS administrators about your complaints.
            </p>

            {complaintLoading || updatesLoading ? (
              <p style={{ color: '#b8c7df' }}>Loading notifications...</p>
            ) : notifications.length === 0 ? (
              <p style={{ color: '#b8c7df' }}>
                No notifications yet. Admin updates will appear here.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {notifications.map((notification) => (
                  <article
                    key={notification.id}
                    style={{
                      background: '#0b1730',
                      border: '1px solid #405675',
                      borderRadius: 10,
                      padding: 14
                    }}
                  >
                    <strong style={{ color: '#50aaff' }}>
                      {notification.complaintTitle}
                    </strong>
                    <p style={{ color: '#8193ad', fontSize: 12, marginTop: 4 }}>
                      Reference: {notification.referenceCode}
                    </p>
                    {notification.status && (
                      <p style={{ color: '#d5dfef', marginTop: 8 }}>
                        Status updated to: {notification.status.replace(/_/g, ' ').toUpperCase()}
                      </p>
                    )}
                    {notification.remark && (
                      <p style={{ color: '#d5dfef', lineHeight: 1.6, marginTop: 8 }}>
                        Admin remark: {notification.remark}
                      </p>
                    )}
                    <p style={{ color: '#8193ad', fontSize: 11, marginTop: 8 }}>
                      {new Date(notification.created_at).toLocaleString()}
                    </p>
                    <button
                      className="secondary-button"
                      style={{ marginTop: 10 }}
                      onClick={() => {
                        setActiveModule('connect');
                        setShowNotifications(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      View Complaint
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {showAuth && !user && (
        <section style={{
          maxWidth: 450,
          margin: '45px auto',
          padding: 30,
          background: '#12243d',
          border: '1px solid #29415f',
          borderRadius: 18
        }}>
          <h2 style={{ marginBottom: 10 }}>
            {authMode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h2>

          <p style={{ color: '#b8c7df', marginBottom: 25 }}>
            {authMode === 'login'
              ? 'Login to your CIVITAS citizen account.'
              : 'Join CIVITAS and become part of civic engagement.'}
          </p>

          <label style={{ display: 'block', marginBottom: 8 }}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            style={inputStyle}
          />

          <label style={{ display: 'block', marginBottom: 8 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            style={inputStyle}
          />

          <button
            className="primary-button"
            disabled={loading}
            onClick={handleAuth}
            style={{ width: '100%', border: 0 }}
          >
            {loading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create Account'}
          </button>

          {message && (
            <p style={{ color: '#21cf91', marginTop: 18, lineHeight: 1.6 }}>
              {message}
            </p>
          )}

          <p style={{ color: '#b8c7df', marginTop: 20, textAlign: 'center' }}>
            {authMode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setMessage('');
              }}
              style={{
                background: 'none',
                border: 0,
                color: '#50aaff',
                cursor: 'pointer'
              }}
            >
              {authMode === 'login' ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </section>
      )}

      {!selected ? (
        <>
          <section className="hero">
            <div className="hero-content">
              <div className="eyebrow">
                CIVIC INTELLIGENCE • PUBLIC ACCOUNTABILITY
              </div>
              <h1>Building a More Transparent and Accountable Society.</h1>
              <p>
                An integrated civic intelligence platform connecting citizens,
                public information and accountability through technology.
              </p>

              <div className="hero-actions">
                <button
                  className="primary-button"
                  onClick={() => document.getElementById('modules')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Explore Modules →
                </button>

                <button
                  className="secondary-button"
                  onClick={() => {
                    setActiveModule('connect');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Citizen Connect
                </button>
              </div>

              <div className="hero-note">
                <span className="status-dot" />
                Five integrated civic intelligence modules
              </div>
            </div>

            <div className="hero-visual">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="visual-center">CIVITAS</div>
              <div className="visual-tag tag-one">Transparency</div>
              <div className="visual-tag tag-two">Accountability</div>
              <div className="visual-tag tag-three">Intelligence</div>
            </div>
          </section>

          <section className="intro" id="modules">
            <div className="section-label">OUR ECOSYSTEM</div>
            <h2>Five Modules. One Civic Vision.</h2>
            <p>Choose a module to explore its capabilities.</p>
          </section>

          <section className="modules">
            {modules.map((module, index) => (
              <button
                key={module.id}
                className="module-card"
                onClick={() => {
                  setActiveModule(module.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{ cursor: 'pointer', textAlign: 'left', color: 'inherit' }}
              >
                <div className="card-top">
                  <span className="module-number">0{index + 1}</span>
                  <span className="module-icon">{module.icon}</span>
                </div>
                <h3>{module.name}</h3>
                <p>{module.title}</p>
                <span className="module-link">Explore Module →</span>
              </button>
            ))}
          </section>

          <section className="mission">
            <div>
              <div className="section-label">OUR MISSION</div>
              <h2>Technology for public good.</h2>
            </div>
            <p>
              CIVITAS aims to make civic information easier to understand,
              public services easier to navigate and accountability more accessible.
            </p>
          </section>
        </>
      ) : (
        <main style={{ maxWidth: 1100, margin: 'auto', padding: '65px 5%', minHeight: '70vh' }}>
          <div className="section-label">CIVITAS PLATFORM / MODULE</div>
          <div style={{ fontSize: 55, marginTop: 25 }}>{selected.icon}</div>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 52px)', margin: '15px 0', fontFamily: 'Space Grotesk' }}>
            {selected.name}
          </h1>
          <h2 style={{ color: selected.color, marginBottom: 20 }}>{selected.title}</h2>
          <p style={{ color: '#b8c7df', lineHeight: 1.8, maxWidth: 700 }}>
            {selected.description}
          </p>

          {selected.id === 'admin' ? (
            <section style={{
              marginTop: 35,
              padding: 28,
              border: '1px solid #f5bd5070',
              borderRadius: 18,
              background: '#12243d'
            }}>
              {!isAdmin ? (
                <p style={{ color: '#f5bd50' }}>
                  Access denied. This account is not an authorized administrator.
                </p>
              ) : (
                <>
                  <h2 style={{ marginBottom: 22 }}>Complaint Management</h2>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: 14,
                    marginBottom: 28
                  }}>
                    {[
                      { label: 'Total', count: adminComplaints.length },
                      { label: 'Submitted', count: adminComplaints.filter(c => c.status === 'submitted').length },
                      { label: 'In Progress', count: adminComplaints.filter(c => c.status === 'in_progress').length },
                      { label: 'Resolved', count: adminComplaints.filter(c => c.status === 'resolved').length }
                    ].map(item => (
                      <div key={item.label} style={{
                        ...cardStyle,
                        textAlign: 'center'
                      }}>
                        <div style={{ color: '#b8c7df', fontSize: 13 }}>{item.label}</div>
                        <div style={{ fontSize: 30, fontWeight: 700, marginTop: 8 }}>
                          {item.count}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                    marginBottom: 20
                  }}>
                    <h3>All Citizen Complaints</h3>
                    <button
                      className="secondary-button"
                      onClick={loadAdminComplaints}
                      disabled={adminLoading}
                    >
                      {adminLoading ? 'Refreshing...' : '↻ Refresh'}
                    </button>
                  </div>

                  {message && (
                    <p style={{ color: '#21cf91', marginBottom: 18, lineHeight: 1.6 }}>
                      {message}
                    </p>
                  )}

                  {adminLoading ? (
                    <p style={{ color: '#b8c7df' }}>Loading complaints...</p>
                  ) : adminComplaints.length === 0 ? (
                    <p style={{ color: '#b8c7df' }}>No complaints found.</p>
                  ) : (
                    <div style={{ display: 'grid', gap: 16 }}>
                      {adminComplaints.map(complaint => (
                        <article key={complaint.id} style={cardStyle}>
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 12,
                            flexWrap: 'wrap'
                          }}>
                            <h3>{complaint.title}</h3>
                            <span style={{ color: '#50aaff', fontSize: 13 }}>
                              {complaint.reference_code}
                            </span>
                          </div>

                          <p style={{
                            color: '#b8c7df',
                            marginTop: 12,
                            lineHeight: 1.6
                          }}>
                            {complaint.description}
                          </p>

                          <p style={{ color: '#b8c7df', marginTop: 12, fontSize: 13 }}>
                            Category: {complaint.category}
                          </p>

                          <p style={{ color: '#8193ad', marginTop: 8, fontSize: 12 }}>
                            Submitted: {new Date(complaint.created_at).toLocaleString()}
                          </p>

                          <label style={{
                            display: 'block',
                            marginTop: 18,
                            marginBottom: 8
                          }}>
                            Update Complaint Status
                          </label>

                          <select
                            value={complaint.status}
                            disabled={adminSavingId === complaint.id}
                            onChange={e => handleStatusUpdate(complaint.id, e.target.value)}
                            style={{
                              ...inputStyle,
                              maxWidth: 300,
                              marginBottom: 0
                            }}
                          >
                            {statuses.map(status => (
                              <option key={status} value={status}>
                                {status.replace('_', ' ').toUpperCase()}
                              </option>
                            ))}
                          </select>

                          {adminSavingId === complaint.id && (
                            <p style={{ color: '#f5bd50', marginTop: 10, fontSize: 13 }}>
                              Updating status...
                            </p>
                          )}

                          <div style={{ marginTop: 22, borderTop: '1px solid #405675', paddingTop: 18 }}>
                            <h4 style={{ marginBottom: 10 }}>Add Admin Remark</h4>
                            <textarea
                              value={adminRemarks[complaint.id] ?? ''}
                              onChange={e => setAdminRemarks(current => ({
                                ...current,
                                [complaint.id]: e.target.value
                              }))}
                              placeholder="Write an update for the citizen..."
                              rows={3}
                              maxLength={1000}
                              style={{ ...inputStyle, resize: 'vertical', marginBottom: 10 }}
                            />
                            <button
                              className="primary-button"
                              disabled={remarkSavingId === complaint.id}
                              onClick={() => handleAddRemark(complaint.id)}
                              style={{ border: 0 }}
                            >
                              {remarkSavingId === complaint.id ? 'Saving...' : 'Save Remark'}
                            </button>
                          </div>

                          <div style={{ marginTop: 22 }}>
                            <h4>Complaint Status & Remark History</h4>
                            {renderComplaintUpdates(complaint.id)}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          ) : selected.id === 'connect' ? (
            <section style={{
              marginTop: 35,
              padding: 28,
              border: `1px solid ${selected.color}70`,
              borderRadius: 18,
              background: '#12243d'
            }}>
              <h2 style={{ marginBottom: 10 }}>Submit a Civic Complaint</h2>
              <p style={{ color: '#b8c7df', lineHeight: 1.7, marginBottom: 25 }}>
                Report a civic issue and keep your reference number to track your submission.
              </p>

              {!user ? (
                <div>
                  <p style={{ color: '#f5bd50', marginBottom: 18 }}>
                    Please login to submit and view your complaints.
                  </p>
                  <button
                    className="primary-button"
                    style={{ border: 0 }}
                    onClick={() => {
                      setShowAuth(true);
                      setAuthMode('login');
                      setMessage('');
                    }}
                  >
                    Login to Continue
                  </button>
                </div>
              ) : (
                <>
                  <label style={{ display: 'block', marginBottom: 8 }}>Complaint Title</label>
                  <input
                    value={complaintTitle}
                    onChange={e => setComplaintTitle(e.target.value)}
                    placeholder="Enter complaint title"
                    maxLength={150}
                    style={inputStyle}
                  />

                  <label style={{ display: 'block', marginBottom: 8 }}>Category</label>
                  <select
                    value={complaintCategory}
                    onChange={e => setComplaintCategory(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="General">General</option>
                    <option value="Roads and Transport">Roads and Transport</option>
                    <option value="Water Supply">Water Supply</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Sanitation">Sanitation</option>
                    <option value="Public Safety">Public Safety</option>
                    <option value="Other">Other</option>
                  </select>

                  <label style={{ display: 'block', marginBottom: 8 }}>Complaint Description</label>
                  <textarea
                    value={complaintDescription}
                    onChange={e => setComplaintDescription(e.target.value)}
                    placeholder="Describe the civic issue..."
                    rows={5}
                    maxLength={3000}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />

                  <button
                    className="primary-button"
                    disabled={complaintSaving}
                    onClick={handleComplaintSubmit}
                    style={{ border: 0 }}
                  >
                    {complaintSaving ? 'Submitting...' : 'Submit Complaint'}
                  </button>

                  {message && (
                    <p style={{ color: '#21cf91', marginTop: 18, lineHeight: 1.6 }}>
                      {message}
                    </p>
                  )}

                  <div style={{ marginTop: 45 }}>
                    <h2 style={{ marginBottom: 20 }}>My Complaint History</h2>

                    {complaintLoading ? (
                      <p style={{ color: '#b8c7df' }}>Loading your complaints...</p>
                    ) : complaints.length === 0 ? (
                      <p style={{ color: '#b8c7df' }}>No complaints submitted yet.</p>
                    ) : (
                      <div style={{ display: 'grid', gap: 16 }}>
                        {complaints.map(complaint => (
                          <article key={complaint.id} style={cardStyle}>
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 12,
                              flexWrap: 'wrap'
                            }}>
                              <h3>{complaint.title}</h3>
                              <span style={{
                                color: '#21cf91',
                                border: '1px solid #21cf91',
                                padding: '5px 10px',
                                borderRadius: 20,
                                fontSize: 12
                              }}>
                                {complaint.status.replace('_', ' ')}
                              </span>
                            </div>

                            <p style={{ color: '#50aaff', marginTop: 12, fontSize: 13 }}>
                              Reference: {complaint.reference_code}
                            </p>

                            <p style={{ color: '#b8c7df', marginTop: 10, lineHeight: 1.6 }}>
                              {complaint.description}
                            </p>

                            <p style={{ color: '#b8c7df', marginTop: 12, fontSize: 13 }}>
                              Category: {complaint.category}
                            </p>

                            <p style={{ color: '#8193ad', marginTop: 8, fontSize: 12 }}>
                              Submitted: {new Date(complaint.created_at).toLocaleString()}
                            </p>

                            <div style={{ marginTop: 18, borderTop: '1px solid #405675', paddingTop: 14 }}>
                              <h4>Updates from CIVITAS Admin</h4>
                              {renderComplaintUpdates(complaint.id)}
                            </div>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          ) : selected.id === 'projects' ? (
            <section style={{ marginTop: 35, padding: 28, border: `1px solid ${selected.color}70`, borderRadius: 18, background: '#12243d' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <h2>Public Development Projects</h2>
                  <p style={{ color: '#b8c7df', marginTop: 8 }}>Project information entered by CIVITAS administrators.</p>
                </div>
                <button className="secondary-button" onClick={loadProjects} disabled={projectsLoading}>{projectsLoading ? 'Refreshing...' : '↻ Refresh'}</button>
              </div>

              {isAdmin && (
                <div style={{ marginTop: 25, padding: 20, border: '1px solid #405675', borderRadius: 12, background: '#0b1730' }}>
                  <h3 style={{ marginBottom: 18 }}>{editingProjectId ? '✎ Edit Project' : '＋ Add New Project'}</h3>
                  <label style={{ display: 'block', marginBottom: 7 }}>Project Name</label>
                  <input value={projectTitle} onChange={e => setProjectTitle(e.target.value)} placeholder="e.g. Community water supply improvement" maxLength={160} style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Department / Agency</label>
                  <input value={projectDepartment} onChange={e => setProjectDepartment(e.target.value)} placeholder="Department name" maxLength={120} style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Location</label>
                  <input value={projectLocation} onChange={e => setProjectLocation(e.target.value)} placeholder="City, district or area" maxLength={160} style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Project Description</label>
                  <textarea value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="Describe the project and its objectives" rows={4} maxLength={2000} style={{ ...inputStyle, resize: 'vertical' }} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Budget (optional, INR)</label>
                  <input type="number" min="0" value={projectBudget} onChange={e => setProjectBudget(e.target.value)} placeholder="Budget in rupees" style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Progress (%)</label>
                  <input type="number" min="0" max="100" value={projectProgress} onChange={e => setProjectProgress(e.target.value)} style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Project Status</label>
                  <select value={projectStatus} onChange={e => setProjectStatus(e.target.value as CivicProject['status'])} style={inputStyle}>
                    <option value="planned">Planned</option><option value="in_progress">In Progress</option><option value="completed">Completed</option><option value="on_hold">On Hold</option>
                  </select>
                  <label style={{ display: 'block', marginBottom: 7 }}>Start Date (optional)</label>
                  <input type="date" value={projectStartDate} onChange={e => setProjectStartDate(e.target.value)} style={inputStyle} />
                  <label style={{ display: 'block', marginBottom: 7 }}>Expected Completion Date (optional)</label>
                  <input type="date" value={projectEndDate} onChange={e => setProjectEndDate(e.target.value)} style={inputStyle} />
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><button className="primary-button" onClick={handleProjectSubmit} disabled={projectSaving} style={{ border: 0 }}>{projectSaving ? 'Saving Project...' : editingProjectId ? 'Save Changes' : 'Add Project'}</button>{editingProjectId && <button className="secondary-button" onClick={() => { setEditingProjectId(null); setProjectTitle(''); setProjectDepartment(''); setProjectLocation(''); setProjectDescription(''); setProjectBudget(''); setProjectProgress('0'); setProjectStatus('planned'); setProjectStartDate(''); setProjectEndDate(''); setMessage('Edit cancelled.'); }}>Cancel</button>}</div>
                </div>
              )}

              {message && <p style={{ color: '#21cf91', marginTop: 18, lineHeight: 1.6 }}>{message}</p>}
              <div style={{ marginTop: 28 }}>
                <h3 style={{ marginBottom: 16 }}>Projects Directory</h3>
                {projectsLoading ? <p style={{ color: '#b8c7df' }}>Loading projects...</p> : projects.length === 0 ? (
                  <p style={{ color: '#b8c7df' }}>No projects have been added yet. {isAdmin ? 'Use the form above to add the first project.' : 'Please check again later.'}</p>
                ) : (
                  <div style={{ display: 'grid', gap: 16 }}>
                    {projects.map(project => (
                      <article key={project.id} style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                          <h3>{project.title}</h3>
                          <span style={{ color: project.status === 'completed' ? '#21cf91' : '#50aaff', fontSize: 12, border: '1px solid currentColor', borderRadius: 20, padding: '5px 10px', height: 'fit-content' }}>{project.status.replace('_', ' ').toUpperCase()}</span>
                        </div>
                        <p style={{ color: '#50aaff', marginTop: 10, fontSize: 13 }}>{project.department} • {project.location}</p>
                        <p style={{ color: '#b8c7df', lineHeight: 1.7, marginTop: 12 }}>{project.description}</p>
                        {project.budget !== null && <p style={{ color: '#d5dfef', marginTop: 12 }}>Budget: ₹{Number(project.budget).toLocaleString('en-IN')}</p>}
                        <div style={{ marginTop: 16 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b8c7df', fontSize: 13, marginBottom: 8 }}><span>Implementation progress</span><strong>{project.progress}%</strong></div>
                          <div style={{ height: 9, background: '#263b58', borderRadius: 20, overflow: 'hidden' }}><div style={{ width: `${project.progress}%`, height: '100%', background: '#21cf91', borderRadius: 20 }} /></div>
                        </div>
                        {isAdmin && <div style={{ marginTop: 16, display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}><div><label style={{ display: 'block', marginBottom: 7 }}>Update progress</label><select value={project.progress} onChange={e => handleProjectProgress(project.id, Number(e.target.value))} style={{ ...inputStyle, marginBottom: 0 }}>{[0,10,20,30,40,50,60,70,80,90,100].map(value => <option key={value} value={value}>{value}%</option>)}</select></div><div><label style={{ display: 'block', marginBottom: 7 }}>Update project status</label><select value={project.status} onChange={e => handleProjectStatus(project.id, e.target.value as CivicProject['status'])} style={{ ...inputStyle, marginBottom: 0 }}><option value="planned">Planned</option><option value="in_progress">In Progress</option><option value="completed">Completed</option><option value="on_hold">On Hold</option></select></div><div style={{ display: 'flex', alignItems: 'end' }}><button className="secondary-button" onClick={() => handleEditProject(project)}>Edit Project</button></div></div>}
                        <p style={{ color: '#8193ad', fontSize: 12, marginTop: 14 }}>Added: {new Date(project.created_at).toLocaleDateString()}</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
              <p style={{ color: '#f5bd50', marginTop: 22, fontSize: 12 }}>Transparency note: Project details shown here are entered by CIVITAS administrators. They are not independently verified government records unless explicitly stated.</p>
            </section>
          ) : selected.id === 'veritas' ? (
            <section style={{ marginTop: 35, padding: 28, border: `1px solid ${selected.color}70`, borderRadius: 18, background: '#12243d' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div><h2>Evidence Submission & Review</h2><p style={{ color: '#b8c7df', marginTop: 8 }}>Submit supporting documents or source links for human review. Submission does not mean evidence has been independently verified.</p></div>
                <button className="secondary-button" onClick={loadEvidence} disabled={evidenceLoading}>{evidenceLoading ? 'Refreshing...' : '↻ Refresh'}</button>
              </div>
              {!user ? (
                <div style={{ marginTop: 24 }}><p style={{ color: '#f5bd50', marginBottom: 16 }}>Please login to submit evidence and view your submissions.</p><button className="primary-button" style={{ border: 0 }} onClick={() => { setShowAuth(true); setAuthMode('login'); }}>Login to Continue</button></div>
              ) : (
                <>
                  {!isAdmin && <div style={{ marginTop: 24, padding: 20, background: '#0b1730', border: '1px solid #405675', borderRadius: 12 }}>
                    <h3 style={{ marginBottom: 16 }}>＋ Submit Evidence</h3>
                    <label style={{ display: 'block', marginBottom: 7 }}>Evidence Title</label>
                    <input value={evidenceTitle} onChange={e => setEvidenceTitle(e.target.value)} maxLength={160} placeholder="Short title describing the evidence" style={inputStyle} />
                    <label style={{ display: 'block', marginBottom: 7 }}>Category</label>
                    <select value={evidenceCategory} onChange={e => setEvidenceCategory(e.target.value)} style={inputStyle}><option>Public Works</option><option>Roads and Transport</option><option>Water Supply</option><option>Sanitation</option><option>Public Safety</option><option>Environment</option><option>Other</option></select>
                    <label style={{ display: 'block', marginBottom: 7 }}>Description / Context</label>
                    <textarea value={evidenceDescription} onChange={e => setEvidenceDescription(e.target.value)} rows={4} maxLength={3000} placeholder="Explain what this evidence shows, when and where it is relevant..." style={{ ...inputStyle, resize: 'vertical' }} />
                    <label style={{ display: 'block', marginBottom: 7 }}>Source URL (optional)</label>
                    <input type="url" value={evidenceSourceUrl} onChange={e => setEvidenceSourceUrl(e.target.value)} placeholder="https://..." style={inputStyle} />
                    <label style={{ display: 'block', marginBottom: 7 }}>Upload a file (optional, max 10 MB)</label>
                    <input id="civitas-evidence-file" type="file" accept="image/*,.pdf,.txt,.doc,.docx" onChange={e => setEvidenceFile(e.target.files?.[0] ?? null)} style={{ ...inputStyle, padding: 10 }} />
                    <button className="primary-button" onClick={handleEvidenceSubmit} disabled={evidenceSaving} style={{ border: 0 }}>{evidenceSaving ? 'Submitting...' : 'Submit Evidence'}</button>
                  </div>}
                  {message && <p style={{ color: '#21cf91', marginTop: 18, lineHeight: 1.6 }}>{message}</p>}
                  <div style={{ marginTop: 28 }}><h3 style={{ marginBottom: 16 }}>{isAdmin ? 'All Evidence Submissions' : 'My Evidence Submissions'}</h3>
                    {evidenceLoading ? <p style={{ color: '#b8c7df' }}>Loading evidence...</p> : evidenceItems.length === 0 ? <p style={{ color: '#b8c7df' }}>No evidence submissions found.</p> : <div style={{ display: 'grid', gap: 14 }}>
                      {evidenceItems.map(item => <article key={item.id} style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><h3>{item.title}</h3><span style={{ color: item.status === 'verified' ? '#21cf91' : item.status === 'rejected' ? '#ff8b8b' : '#f5bd50', border: '1px solid currentColor', borderRadius: 20, padding: '5px 10px', fontSize: 12, height: 'fit-content' }}>{item.status.toUpperCase()}</span></div>
                        <p style={{ color: '#50aaff', marginTop: 9, fontSize: 13 }}>{item.category}</p><p style={{ color: '#b8c7df', lineHeight: 1.65, marginTop: 10 }}>{item.description}</p>
                        {item.source_url && <p style={{ marginTop: 10 }}><a href={item.source_url} target="_blank" rel="noreferrer" style={{ color: '#50aaff' }}>Open source link ↗</a></p>}
                        {item.file_path && <button className="secondary-button" style={{ marginTop: 10 }} onClick={() => openEvidenceFile(item.file_path!)}>Open uploaded file</button>}
                        {item.review_notes && <p style={{ color: '#d5dfef', marginTop: 12 }}>Reviewer notes: {item.review_notes}</p>}
                        <p style={{ color: '#8193ad', fontSize: 12, marginTop: 12 }}>Submitted: {new Date(item.created_at).toLocaleString()}</p>
                        {isAdmin && <div style={{ marginTop: 16, borderTop: '1px solid #405675', paddingTop: 15 }}><label style={{ display: 'block', marginBottom: 7 }}>Review notes (optional)</label><textarea rows={2} value={evidenceReviewNotes[item.id] ?? item.review_notes ?? ''} onChange={e => setEvidenceReviewNotes(current => ({ ...current, [item.id]: e.target.value }))} maxLength={1500} style={{ ...inputStyle, resize: 'vertical' }} /><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><button className="primary-button" disabled={evidenceReviewingId === item.id} onClick={() => handleEvidenceReview(item, 'verified')} style={{ border: 0 }}>Mark Verified</button><button className="secondary-button" disabled={evidenceReviewingId === item.id} onClick={() => handleEvidenceReview(item, 'rejected')}>Reject</button><button className="secondary-button" disabled={evidenceReviewingId === item.id} onClick={() => handleEvidenceReview(item, 'pending')}>Return to Pending</button></div></div>}
                      </article>)}
                    </div>}
                  </div>
                </>
              )}
              <p style={{ color: '#f5bd50', marginTop: 22, fontSize: 12 }}>Review status reflects a CIVITAS administrator's review only; it is not an official government certification.</p>
            </section>
          ) : selected.id === 'insight' ? (
            <section style={{ marginTop: 35, padding: 28, border: `1px solid ${selected.color}70`, borderRadius: 18, background: '#12243d' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <h2>CIVITAS INSIGHT — Civic Intelligence Centre</h2>
                  <p style={{ color: '#b8c7df', marginTop: 8, lineHeight: 1.7 }}>Explore patterns and summaries calculated from complaint and project records available to your account.</p>
                </div>
                <button className="secondary-button" onClick={loadGovmetrix} disabled={govLoading}>{govLoading ? 'Refreshing...' : '↻ Refresh Data'}</button>
              </div>
              <div style={{ marginTop: 18, padding: 14, borderRadius: 10, border: '1px solid #f5bd5070', background: '#2a2418' }}>
                <p style={{ color: '#f5d28a', fontSize: 13, lineHeight: 1.65 }}>Transparency notice: This first release uses rule-based analysis of CIVITAS database records. It is not connected to a generative AI service yet, and it does not represent official government findings or independently verified conditions.</p>
              </div>
              {!user && <p style={{ color: '#f5bd50', marginTop: 18 }}>Login to view complaint records available to your account. Public project records may still appear according to database permissions.</p>}
              {govError && <p style={{ color: '#ffb1b1', marginTop: 16 }}>Data warning: {govError}</p>}
              {govLoading ? <p style={{ color: '#b8c7df', marginTop: 22 }}>Loading CIVITAS records...</p> : (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 14, marginTop: 24 }}>
                    {[
                      { label: 'Visible Complaints', value: govComplaints === null ? 'Login required' : govComplaints.length },
                      { label: 'Visible Projects', value: govProjects.length },
                      { label: 'Resolved Complaints', value: (govComplaints ?? []).filter(item => (item.status || '').toLowerCase() === 'resolved').length },
                      { label: 'Projects On Hold', value: govProjects.filter(item => item.status === 'on_hold').length }
                    ].map(item => <div key={item.label} style={{ ...cardStyle, textAlign: 'center' }}><p style={{ color: '#b8c7df', fontSize: 12 }}>{item.label}</p><p style={{ color: '#fff', fontSize: 25, fontWeight: 700, marginTop: 8 }}>{item.value}</p></div>)}
                  </div>
                  <div style={{ marginTop: 28, ...cardStyle }}>
                    <h3 style={{ marginBottom: 10 }}>Ask CIVITAS INSIGHT</h3>
                    <p style={{ color: '#b8c7df', fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>Ask about complaint categories, unresolved complaints, project progress, or current records. Answers are generated from the data currently loaded by this app.</p>
                    <textarea value={insightQuestion} onChange={event => setInsightQuestion(event.target.value)} rows={3} maxLength={500} placeholder="Example: Which complaint category appears most often?" style={{ ...inputStyle, resize: 'vertical' }} />
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                      <button className="primary-button" onClick={generateInsightReport} disabled={govLoading} style={{ border: 0 }}>Analyse Available Data</button>
                      <button className="secondary-button" onClick={() => { setInsightQuestion(''); setInsightAnswer(''); }}>Clear</button>
                    </div>
                    {insightAnswer && <div style={{ marginTop: 18, padding: 18, borderRadius: 12, background: '#142d49', border: '1px solid #55749a' }}><h4 style={{ color: '#9fcaff', marginBottom: 9 }}>CIVITAS Data Analysis</h4><p style={{ color: '#e0e9f5', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{insightAnswer}</p></div>}
                  </div>
                  <div style={{ marginTop: 28 }}>
                    <h3 style={{ marginBottom: 14 }}>Complaint Category Signals</h3>
                    {(govComplaints ?? []).length === 0 ? <p style={{ color: '#b8c7df' }}>No complaint records are available in the current account scope.</p> : <div style={{ display: 'grid', gap: 10 }}>
                      {Object.entries((govComplaints ?? []).reduce<Record<string, number>>((counts, item) => { const key = item.category?.trim() || 'Unspecified'; counts[key] = (counts[key] || 0) + 1; return counts; }, {})).sort((a, b) => b[1] - a[1]).map(([category, count]) => <article key={category} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><strong>{category}</strong><strong>{count}</strong></div><p style={{ color: '#91a4bf', fontSize: 12, marginTop: 6 }}>{Math.round(count / (govComplaints ?? []).length * 100)}% of visible complaint records</p></article>)}
                    </div>}
                  </div>
                  <div style={{ marginTop: 28 }}>
                    <h3 style={{ marginBottom: 14 }}>Project Progress Signals</h3>
                    {govProjects.length === 0 ? <p style={{ color: '#b8c7df' }}>No project records are available in the current access scope.</p> : <div style={{ display: 'grid', gap: 10 }}>{[...govProjects].sort((a, b) => (Number(a.progress) || 0) - (Number(b.progress) || 0)).slice(0, 8).map(project => <article key={project.id} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong>{project.title}</strong><strong>{Math.min(100, Math.max(0, Number(project.progress) || 0))}%</strong></div><p style={{ color: '#b8c7df', fontSize: 12, marginTop: 6 }}>{project.department || 'Unspecified department'} · {(project.status || 'unknown').replace(/_/g, ' ')}</p></article>)}</div>}
                  </div>
                </>
              )}
              <p style={{ color: '#91a4bf', fontSize: 11, marginTop: 22 }}>Data scope follows the current Supabase Row Level Security policies and signed-in account permissions.</p>
            </section>
          ) : selected.id === 'govmetrix' ? (
            <section style={{ marginTop: 35, padding: 28, border: `1px solid ${selected.color}70`, borderRadius: 18, background: '#12243d' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <h2>GOVMETRIX — Analytics Command Centre</h2>
                  <p style={{ color: '#b8c7df', marginTop: 8, lineHeight: 1.7 }}>Live analytics calculated from records currently accessible in the CIVITAS Supabase database.</p>
                </div>
                <div style={{ display: 'flex', gap: 9, flexWrap: 'wrap' }}>
                  <button className="secondary-button" onClick={loadGovmetrix} disabled={govLoading}>{govLoading ? 'Refreshing...' : '↻ Refresh Analytics'}</button>
                  <button className="secondary-button" onClick={downloadGovmetrixCsv} disabled={govLoading}>↓ Export CSV</button>
                  <button className="secondary-button" onClick={printGovmetrixReport} disabled={govLoading}>Print / Save PDF</button>
                </div>
              </div>

              <div style={{ marginTop: 18, padding: 14, borderRadius: 10, border: '1px solid #f5bd5070', background: '#2a2418' }}>
                <p style={{ color: '#f5d28a', fontSize: 13, lineHeight: 1.65 }}>Data integrity notice: figures below are calculated only from records returned by the current CIVITAS prototype and the signed-in account's database permissions. They are not official government statistics, independently audited results, or proof of department-wide performance.</p>
              </div>

              {govError && <div style={{ marginTop: 18, padding: 13, borderRadius: 9, border: '1px solid #ff8b8b70', background: '#351f2a', color: '#ffb1b1' }}><strong>Analytics data warning:</strong> {govError}</div>}

              {govLoading ? <p style={{ color: '#b8c7df', marginTop: 24 }}>Loading analytics from Supabase...</p> : (
                <>
                  <div style={{ marginTop: 26 }}>
                    <h3 style={{ marginBottom: 14 }}>Public Project Overview</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))', gap: 14 }}>
                      {[
                        { label: 'Projects Recorded', value: govProjects.length },
                        { label: 'Planned', value: govProjects.filter(p => p.status === 'planned').length },
                        { label: 'In Progress', value: govProjects.filter(p => p.status === 'in_progress').length },
                        { label: 'Completed', value: govProjects.filter(p => p.status === 'completed').length },
                        { label: 'On Hold', value: govProjects.filter(p => p.status === 'on_hold').length },
                        { label: 'Average Progress', value: `${govProjects.length ? Math.round(govProjects.reduce((sum, p) => sum + Math.min(100, Math.max(0, Number(p.progress) || 0)), 0) / govProjects.length) : 0}%` }
                      ].map(item => <div key={item.label} style={{ ...cardStyle, textAlign: 'center' }}><p style={{ color: '#b8c7df', fontSize: 13 }}>{item.label}</p><p style={{ color: '#fff', fontSize: 29, fontWeight: 700, marginTop: 8 }}>{item.value}</p></div>)}
                    </div>
                  </div>

                  <div style={{ marginTop: 30 }}>
                    <h3 style={{ marginBottom: 14 }}>Complaint Overview</h3>
                    {govComplaints === null ? (
                      <div style={{ ...cardStyle, marginTop: 10 }}><p style={{ color: '#b8c7df', lineHeight: 1.7 }}>Login to view complaint metrics. Platform-wide complaint totals are available only when the signed-in account has the required administrator permissions.</p><button className="primary-button" style={{ border: 0, marginTop: 14 }} onClick={() => { setShowAuth(true); setAuthMode('login'); }}>Login to Continue</button></div>
                    ) : (() => {
                      const total = govComplaints.length;
                      const countStatus = (status: string) => govComplaints.filter(c => (c.status || '').trim().toLowerCase() === status).length;
                      const submitted = countStatus('submitted');
                      const underReview = countStatus('under_review');
                      const inProgress = countStatus('in_progress');
                      const resolved = countStatus('resolved');
                      const rejected = countStatus('rejected');
                      const pending = submitted + underReview;
                      const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;
                      const statusRows = [
                        { label: 'Submitted', value: submitted, color: '#50aaff' },
                        { label: 'Under Review', value: underReview, color: '#f5bd50' },
                        { label: 'In Progress', value: inProgress, color: '#9b79ff' },
                        { label: 'Resolved', value: resolved, color: '#21cf91' },
                        { label: 'Rejected', value: rejected, color: '#ff8b8b' }
                      ];
                      const categoryCounts = govComplaints.reduce<Record<string, number>>((acc, c) => {
                        const key = c.category?.trim() || 'Unspecified';
                        acc[key] = (acc[key] || 0) + 1;
                        return acc;
                      }, {});
                      const categoryRows = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
                      const unknownStatus = total - statusRows.reduce((sum, item) => sum + item.value, 0);
                      return <>
                        <p style={{ color: '#b8c7df', fontSize: 12, marginBottom: 14 }}>{isAdmin ? 'Platform-wide complaint records visible to the administrator under current database access policies.' : 'Only complaints belonging to your signed-in account are included.'}</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 14 }}>
                          {[
                            { label: isAdmin ? 'Total Complaints' : 'Your Complaints', value: total },
                            { label: 'Pending Review', value: pending },
                            { label: 'In Progress', value: inProgress },
                            { label: 'Resolved', value: resolved },
                            { label: 'Rejected', value: rejected },
                            { label: 'Resolution Rate', value: `${resolutionRate}%` }
                          ].map(item => <div key={item.label} style={{ ...cardStyle, textAlign: 'center' }}><p style={{ color: '#b8c7df', fontSize: 13 }}>{item.label}</p><p style={{ color: '#fff', fontSize: 29, fontWeight: 700, marginTop: 8 }}>{item.value}</p></div>)}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Complaint Status Breakdown</h3>
                          {total === 0 ? <p style={{ color: '#b8c7df' }}>No complaint records are available in this data scope yet.</p> : <div style={{ ...cardStyle, display: 'grid', gap: 15 }}>
                            {statusRows.map(item => <div key={item.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(105px, 1fr) 2fr auto', alignItems: 'center', gap: 12 }}><span style={{ color: '#d5dfef', fontSize: 13 }}>{item.label}</span><div style={{ height: 9, background: '#263b58', borderRadius: 20, overflow: 'hidden' }}><div style={{ width: `${total ? (item.value / total) * 100 : 0}%`, height: '100%', background: item.color, borderRadius: 20 }} /></div><strong style={{ color: '#fff', minWidth: 48, textAlign: 'right' }}>{item.value} <span style={{ color: '#91a4bf', fontSize: 11 }}>{total ? `${Math.round(item.value / total * 100)}%` : '0%'}</span></strong></div>)}
                            {unknownStatus > 0 && <p style={{ color: '#f5bd50', fontSize: 12 }}>Other / unrecognized statuses: {unknownStatus}. These records are included in total complaints but not in the standard status rows.</p>}
                          </div>}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Complaint Category Analytics</h3>
                          {categoryRows.length === 0 ? <p style={{ color: '#b8c7df' }}>No category data is available yet.</p> : <div style={{ ...cardStyle, display: 'grid', gap: 15 }}>
                            {categoryRows.map(([category, count]) => <div key={category} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) 2fr auto', alignItems: 'center', gap: 12 }}><span style={{ color: '#d5dfef', fontSize: 13 }}>{category}</span><div style={{ height: 9, background: '#263b58', borderRadius: 20, overflow: 'hidden' }}><div style={{ width: `${total ? (count / total) * 100 : 0}%`, height: '100%', background: '#50aaff', borderRadius: 20 }} /></div><strong style={{ color: '#fff', minWidth: 55, textAlign: 'right' }}>{count} <span style={{ color: '#91a4bf', fontSize: 11 }}>{total ? `${Math.round(count / total * 100)}%` : '0%'}</span></strong></div>)}
                          </div>}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Category-wise Status Breakdown</h3>
                          {categoryRows.length === 0 ? <p style={{ color: '#b8c7df' }}>Category-wise status details will appear when complaint records are available.</p> : <div style={{ display: 'grid', gap: 12 }}>
                            {categoryRows.map(([category]) => {
                              const rows = govComplaints.filter(c => (c.category?.trim() || 'Unspecified') === category);
                              const done = rows.filter(c => (c.status || '').toLowerCase() === 'resolved').length;
                              const waiting = rows.filter(c => ['submitted', 'under_review'].includes((c.status || '').toLowerCase())).length;
                              const working = rows.filter(c => (c.status || '').toLowerCase() === 'in_progress').length;
                              return <article key={category} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong>{category}</strong><strong>{rows.length} complaints</strong></div><p style={{ color: '#b8c7df', fontSize: 12, marginTop: 8 }}>Pending review: {waiting} · In progress: {working} · Resolved: {done}</p></article>;
                            })}
                          </div>}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Recent Complaint Records</h3>
                          {total === 0 ? <p style={{ color: '#b8c7df' }}>No complaints to display.</p> : <div style={{ display: 'grid', gap: 11 }}>
                            {[...govComplaints].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 8).map(c => <article key={c.id} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong>{c.title || 'Untitled complaint'}</strong><span style={{ color: c.status === 'resolved' ? '#21cf91' : c.status === 'rejected' ? '#ff8b8b' : '#f5bd50', fontSize: 12 }}>{(c.status || 'unknown').replace(/_/g, ' ').toUpperCase()}</span></div><p style={{ color: '#50aaff', fontSize: 12, marginTop: 7 }}>{c.reference_code} · {c.category || 'Unspecified'}</p><p style={{ color: '#91a4bf', fontSize: 12, marginTop: 7 }}>Recorded: {c.created_at ? new Date(c.created_at).toLocaleString() : 'Date unavailable'}</p></article>)}
                          </div>}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Monthly Complaint Trends — Last 6 Months</h3>
                          {(() => {
                            const now = new Date();
                            const months = Array.from({ length: 6 }, (_, index) => {
                              const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
                              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                              return { key, label: date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }), count: 0 };
                            });
                            const monthMap = new Map(months.map(month => [month.key, month]));
                            govComplaints.forEach(complaint => {
                              if (!complaint.created_at) return;
                              const date = new Date(complaint.created_at);
                              if (Number.isNaN(date.getTime())) return;
                              const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                              const month = monthMap.get(key);
                              if (month) month.count += 1;
                            });
                            const maxCount = Math.max(1, ...months.map(month => month.count));
                            return <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: 10, alignItems: 'end' }}>
                              {months.map(month => <div key={month.key} style={{ textAlign: 'center', minWidth: 0 }}><strong style={{ color: '#fff', fontSize: 13 }}>{month.count}</strong><div style={{ height: 110, display: 'flex', alignItems: 'end', margin: '8px auto', maxWidth: 42, background: '#263b58', borderRadius: 8, overflow: 'hidden' }}><div title={`${month.count} complaints`} style={{ width: '100%', height: `${(month.count / maxCount) * 100}%`, minHeight: month.count ? 5 : 0, background: '#50aaff', borderRadius: 8 }} /></div><span style={{ color: '#b8c7df', fontSize: 11 }}>{month.label}</span></div>)}
                            </div>;
                          })()}
                          <p style={{ color: '#91a4bf', fontSize: 11, marginTop: 8 }}>Counts use complaint creation dates and the records visible to this account.</p>
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Resolution Time Analytics</h3>
                          {(() => {
                            const resolutionDurations = govComplaints.flatMap(complaint => {
                              const resolvedUpdate = govComplaintUpdates.find(update => update.complaint_id === complaint.id && (update.status || '').trim().toLowerCase() === 'resolved');
                              if (!resolvedUpdate || !complaint.created_at) return [];
                              const start = new Date(complaint.created_at).getTime();
                              const end = new Date(resolvedUpdate.created_at).getTime();
                              if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return [];
                              return [(end - start) / 86400000];
                            });
                            const averageDays = resolutionDurations.length ? resolutionDurations.reduce((sum, days) => sum + days, 0) / resolutionDurations.length : null;
                            return <div style={cardStyle}>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14 }}>
                                <div><p style={{ color: '#b8c7df', fontSize: 12 }}>Average recorded resolution time</p><p style={{ color: '#fff', fontSize: 26, fontWeight: 700, marginTop: 6 }}>{averageDays === null ? '—' : `${averageDays.toFixed(1)} days`}</p></div>
                                <div><p style={{ color: '#b8c7df', fontSize: 12 }}>Complaints with resolution history</p><p style={{ color: '#fff', fontSize: 26, fontWeight: 700, marginTop: 6 }}>{resolutionDurations.length}</p></div>
                              </div>
                              <p style={{ color: '#91a4bf', fontSize: 11, marginTop: 10 }}>Calculated from complaint creation time to the first recorded “resolved” event in complaint_updates. Records without a resolution event are excluded.</p>
                              {govHistoryError && <p style={{ color: '#f5bd50', fontSize: 12, marginTop: 8 }}>{govHistoryError}</p>}
                            </div>;
                          })()}
                        </div>

                        <div style={{ marginTop: 28 }}>
                          <h3 style={{ marginBottom: 14 }}>Category Performance</h3>
                          {categoryRows.length === 0 ? <p style={{ color: '#b8c7df' }}>No category performance data available.</p> : <div style={{ display: 'grid', gap: 10 }}>
                            {categoryRows.map(([category]) => {
                              const records = govComplaints.filter(c => (c.category?.trim() || 'Unspecified') === category);
                              const resolvedCount = records.filter(c => (c.status || '').trim().toLowerCase() === 'resolved').length;
                              const rate = records.length ? Math.round(resolvedCount / records.length * 100) : 0;
                              return <article key={category} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong>{category}</strong><span style={{ color: '#21cf91' }}>{rate}% resolved</span></div><p style={{ color: '#b8c7df', fontSize: 12, marginTop: 7 }}>{records.length} total · {resolvedCount} resolved · {records.length - resolvedCount} not marked resolved</p><div style={{ height: 8, background: '#263b58', borderRadius: 20, overflow: 'hidden', marginTop: 9 }}><div style={{ width: `${rate}%`, height: '100%', background: '#21cf91', borderRadius: 20 }} /></div></article>;
                            })}
                          </div>}
                          <p style={{ color: '#91a4bf', fontSize: 11, marginTop: 8 }}>This is a status-based summary, not a judgement of department performance.</p>
                        </div>
                      </>;
                    })()}
                  </div>

                  <div style={{ marginTop: 30 }}>
                    <h3 style={{ marginBottom: 14 }}>Department-wise Project Records</h3>
                    {govProjects.length === 0 ? <p style={{ color: '#b8c7df' }}>No project records are available yet.</p> : <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
                      {Object.entries(govProjects.reduce<Record<string, number>>((counts, project) => { const name = project.department?.trim() || 'Unspecified'; counts[name] = (counts[name] || 0) + 1; return counts; }, {})).sort((a, b) => b[1] - a[1]).map(([department, count]) => <div key={department} style={{ display: 'grid', gridTemplateColumns: 'minmax(110px, 1fr) 2fr auto', alignItems: 'center', gap: 12 }}><span style={{ color: '#d5dfef', fontSize: 13 }}>{department}</span><div style={{ height: 9, background: '#263b58', borderRadius: 20, overflow: 'hidden' }}><div style={{ width: `${(count / govProjects.length) * 100}%`, height: '100%', background: '#50aaff', borderRadius: 20 }} /></div><strong style={{ color: '#fff' }}>{count}</strong></div>)}
                    </div>}
                  </div>

                  <div style={{ marginTop: 30 }}>
                    <h3 style={{ marginBottom: 14 }}>Project Register</h3>
                    {govProjects.length === 0 ? <p style={{ color: '#b8c7df' }}>No project records to display.</p> : <div style={{ display: 'grid', gap: 12 }}>
                      {govProjects.map(project => { const progress = Math.min(100, Math.max(0, Number(project.progress) || 0)); return <article key={project.id} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}><strong>{project.title}</strong><span style={{ color: project.status === 'completed' ? '#21cf91' : project.status === 'on_hold' ? '#f5bd50' : '#50aaff', fontSize: 12 }}>{(project.status || 'unknown').replace(/_/g, ' ').toUpperCase()}</span></div><p style={{ color: '#b8c7df', fontSize: 13, marginTop: 8 }}>{project.department || 'Unspecified department'} • {project.location || 'Location not specified'}</p><div style={{ display: 'flex', justifyContent: 'space-between', color: '#b8c7df', fontSize: 12, marginTop: 14 }}><span>Recorded implementation progress</span><strong>{progress}%</strong></div><div style={{ height: 8, background: '#263b58', borderRadius: 20, overflow: 'hidden', marginTop: 7 }}><div style={{ width: `${progress}%`, height: '100%', background: '#21cf91', borderRadius: 20 }} /></div>{project.expected_end_date && <p style={{ color: '#91a4bf', fontSize: 12, marginTop: 10 }}>Expected completion: {new Date(project.expected_end_date).toLocaleDateString()}</p>}</article>; })}
                    </div>}
                  </div>

                  <div style={{ marginTop: 30 }}>
                    <h3 style={{ marginBottom: 14 }}>Department Project Performance</h3>
                    {govProjects.length === 0 ? <p style={{ color: '#b8c7df' }}>No department project data available.</p> : <div style={{ display: 'grid', gap: 10 }}>
                      {Object.entries(govProjects.reduce<Record<string, CivicProject[]>>((groups, project) => {
                        const department = project.department?.trim() || 'Unspecified';
                        if (!groups[department]) groups[department] = [];
                        groups[department].push(project);
                        return groups;
                      }, {})).sort((a, b) => b[1].length - a[1].length).map(([department, records]) => {
                        const average = Math.round(records.reduce((sum, project) => sum + Math.min(100, Math.max(0, Number(project.progress) || 0)), 0) / records.length);
                        const completed = records.filter(project => project.status === 'completed').length;
                        return <article key={department} style={cardStyle}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><strong>{department}</strong><strong>{average}% average progress</strong></div><p style={{ color: '#b8c7df', fontSize: 12, marginTop: 7 }}>{records.length} projects · {completed} marked completed</p><div style={{ height: 8, background: '#263b58', borderRadius: 20, overflow: 'hidden', marginTop: 9 }}><div style={{ width: `${average}%`, height: '100%', background: '#21cf91', borderRadius: 20 }} /></div></article>;
                      })}
                    </div>}
                  </div>

                  <div style={{ marginTop: 30 }}>
                    <h3 style={{ marginBottom: 14 }}>Project Progress Comparison</h3>
                    {govProjects.length === 0 ? <p style={{ color: '#b8c7df' }}>No projects to compare.</p> : <div style={{ ...cardStyle, display: 'grid', gap: 14 }}>
                      {[...govProjects].sort((a, b) => (Number(b.progress) || 0) - (Number(a.progress) || 0)).slice(0, 10).map(project => {
                        const progress = Math.min(100, Math.max(0, Number(project.progress) || 0));
                        return <div key={project.id}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginBottom: 7 }}><span style={{ color: '#d5dfef', fontSize: 13 }}>{project.title}</span><strong style={{ color: '#fff', fontSize: 12 }}>{progress}%</strong></div><div style={{ height: 9, background: '#263b58', borderRadius: 20, overflow: 'hidden' }}><div style={{ width: `${progress}%`, height: '100%', background: '#50aaff', borderRadius: 20 }} /></div></div>;
                      })}
                      {govProjects.length > 10 && <p style={{ color: '#91a4bf', fontSize: 11 }}>Showing the 10 projects with the highest recorded progress.</p>}
                    </div>}
                  </div>
                </>
              )}
            </section>
          ) : (            <section style={{ marginTop: 35, padding: 28, border: `1px solid ${selected.color}70`, borderRadius: 18, background: '#12243d' }}>
              <h2 style={{ marginBottom: 15 }}>Module Overview</h2>
              <p style={{ color: '#b8c7df', lineHeight: 1.8 }}>This module is part of the CIVITAS civic intelligence ecosystem. Its interface and core workflows are being developed. Data and services will be connected as implementation progresses.</p>
              <p style={{ color: '#f5bd50', marginTop: 20, fontSize: 13 }}>Prototype module — live government integrations are not yet connected.</p>
            </section>
          )}

          <button
            className="primary-button"
            style={{ border: 0, marginTop: 28 }}
            onClick={() => {
              setActiveModule(null);
              setMessage('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            ← Back to CIVITAS Home
          </button>
        </main>
      )}

      <footer className="footer-brand">
        CIVITAS • INTELLIGENCE FOR PUBLIC GOOD
      </footer>
    </div>
  );
}
