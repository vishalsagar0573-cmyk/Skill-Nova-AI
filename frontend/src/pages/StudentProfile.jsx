import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, BookOpen, Briefcase, Award, CheckCircle2, Loader2, 
  Plus, Trash2, Github, Linkedin, Code, Sparkles, AlertCircle, Save, Calendar
} from 'lucide-react';
import axios from 'axios';
import { CircularProgress } from '../components/dashboard/DashboardComponents';
import SkillSelector from '../components/SkillSelector';
import { useTheme } from '../context/ThemeContext';

export default function StudentProfile() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [profile, setProfile] = useState({
    full_name: '', usn: '', email: '', department: '', branch: '', semester: '', cgpa: '',
    technical_skills: '', dsa_level: '', coding_platform: '', leetcode_score: '', hackerrank_score: '',
    preferred_job_role: '', career_interests: '', github_url: '', linkedin_url: '',
    profile_completion: 0,
    projects: [], internships: [], certifications: []
  });

  const [activeTab, setActiveTab] = useState('basic'); // 'basic' | 'projects' | 'internships' | 'certifications'

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/student-profile/me');
      if (response.data) {
        const data = response.data;
        if (data.internships && Array.isArray(data.internships)) {
          data.internships = data.internships.map(intern => ({
            ...intern,
            is_ongoing: !intern.end_date && !!intern.start_date
          }));
        }
        setProfile(data);
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        setError('Failed to load student profile.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      // Validate internship chronological dates before sending
      if (profile.internships && Array.isArray(profile.internships)) {
        for (let i = 0; i < profile.internships.length; i++) {
          const intern = profile.internships[i];
          if (intern.start_date && intern.end_date && !intern.is_ongoing) {
            if (intern.end_date < intern.start_date) {
              setError(`Validation Error: Internship #${i + 1} (${intern.company || 'Experience'}) end date (${intern.end_date}) cannot be earlier than start date (${intern.start_date}).`);
              setSaving(false);
              return;
            }
          }
        }
      }

      const payload = { ...profile };
      
      // Sanitize numeric fields to prevent FastAPI Pydantic validation errors
      if (payload.semester === '') payload.semester = null;
      else if (payload.semester !== null) payload.semester = parseInt(payload.semester, 10);
      
      if (payload.cgpa === '') payload.cgpa = null;
      else if (payload.cgpa !== null) payload.cgpa = parseFloat(payload.cgpa);

      // Clean and sanitize internships array for database synchronization
      if (payload.internships && Array.isArray(payload.internships)) {
        payload.internships = payload.internships.map(intern => ({
          company: intern.company || '',
          role: intern.role || '',
          start_date: intern.start_date && intern.start_date.trim() ? intern.start_date.trim() : null,
          end_date: (intern.is_ongoing || !intern.end_date || !intern.end_date.trim()) ? null : intern.end_date.trim(),
          duration: intern.duration || null,
          description: intern.description || ''
        }));
      }
      
      const response = await axios.put('http://localhost:8000/api/student-profile/me', payload);
      const updated = response.data;
      if (updated.internships && Array.isArray(updated.internships)) {
        updated.internships = updated.internships.map(intern => ({
          ...intern,
          is_ongoing: !intern.end_date && !!intern.start_date
        }));
      }
      setProfile(updated);
      setSuccess('Profile updated successfully! AI analysis vectors refreshed.');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      let errorMsg = 'Failed to save student profile.';
      const detail = err.response?.data?.detail;
      
      if (detail) {
        if (typeof detail === 'string') {
          errorMsg = detail;
        } else if (Array.isArray(detail)) {
          errorMsg = 'Validation Error: ' + detail.map(e => `${e.loc.slice(-1)[0]}: ${e.msg}`).join(', ');
        }
      }
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const addItem = (type, defaultItem) => {
    setProfile(prev => ({ ...prev, [type]: [...prev[type], defaultItem] }));
  };

  const removeItem = (type, index) => {
    setProfile(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (type, index, field, value) => {
    setProfile(prev => {
      const newItems = [...prev[type]];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, [type]: newItems };
    });
  };

  const handleInternshipOngoingToggle = (index, isChecked) => {
    setProfile(prev => {
      const newInternships = [...(prev.internships || [])];
      newInternships[index] = {
        ...newInternships[index],
        is_ongoing: isChecked,
        end_date: isChecked ? '' : (newInternships[index].end_date || '')
      };
      return { ...prev, internships: newInternships };
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[85vh] text-center p-6">
        <div className={`p-4 rounded-3xl border mb-4 animate-pulse ${isDark ? 'bg-[#B88952]/15 border-[#B88952]/30' : 'bg-[#7E5824]/10 border-[#7E5824]/30'}`}>
          <Loader2 className={`w-12 h-12 animate-spin ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
        </div>
        <h2 className="font-display text-xl font-bold text-[#202333] dark:text-[#F3EBDD] mb-1">Loading Student Profile...</h2>
        <p className="text-sm text-[#625B50] dark:text-[#A7A29A]">Retrieving academic credentials, verified skills, and project records.</p>
      </div>
    );
  }

  const labelClass = "block text-xs font-semibold text-[#625B50] dark:text-[#DCCDB8] uppercase tracking-wider mb-2 font-display";

  return (
    <div className="container mx-auto px-4 py-6 md:px-8 md:py-8 max-w-6xl space-y-8">
      
      {/* Datalist for Job Role options */}
      <datalist id="job-roles">
        <option value="Frontend Developer" />
        <option value="Backend Developer" />
        <option value="Full Stack Developer" />
        <option value="AI Engineer" />
        <option value="Machine Learning Engineer" />
        <option value="Data Scientist" />
        <option value="Data Analyst" />
        <option value="DevOps Engineer" />
        <option value="Cloud Engineer" />
        <option value="Cyber Security Engineer" />
        <option value="Mobile App Developer" />
        <option value="Software Engineer" />
        <option value="Java Developer" />
        <option value="Python Developer" />
      </datalist>

      {/* Header Card with Circular Profile Completion */}
      <div 
        className="glass-card p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#B88952]/10 rounded-full blur-[100px] pointer-events-none -z-10" />

        <div className="space-y-2 max-w-xl">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${isDark ? 'bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30' : 'bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30'}`}>
            <Sparkles className="w-3.5 h-3.5" />
            Candidate Intelligence Dossier
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-extrabold text-[#202333] dark:text-[#F3EBDD] tracking-tight">
            Student Profile
          </h1>
          <p className="text-sm text-[#625B50] dark:text-[#DCCDB8] leading-relaxed">
            Manage your academic records, technical competencies, and project portfolio. This data feeds into the Unified Competency model and XGBoost career classifier.
          </p>
        </div>

        {/* Circular Completion Indicator from Backend */}
        <div className={`p-4 rounded-3xl border flex items-center gap-5 min-w-[220px] shrink-0 shadow-lg ${
          isDark ? 'bg-[#252525]/80 border-[rgba(198,161,106,0.25)]' : 'bg-[#FFFCF6] border-[#DCCBB1]'
        }`}>
          <CircularProgress 
            percentage={profile.profile_completion || 0} 
            size={76} 
            strokeWidth={7} 
            color="indigo" 
          />
          <div>
            <span className="text-xs uppercase tracking-wider text-text-secondary font-semibold block">
              Profile Completeness
            </span>
            <span className="text-lg font-bold text-text-main block mt-0.5">
              {profile.profile_completion || 0}% Complete
            </span>
            <span className="text-[11px] text-primary font-medium flex items-center gap-1 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {profile.profile_completion >= 80 ? 'Optimal match readiness' : 'More data unlocks better matches'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2.5 pb-2 scrollbar-hide border-b border-border">
        {[
          { id: 'basic', label: 'Basic Info & Skills', icon: User, count: null },
          { id: 'projects', label: 'Projects', icon: Code, count: profile.projects?.length || 0 },
          { id: 'internships', label: 'Internships', icon: Briefcase, count: profile.internships?.length || 0 },
          { id: 'certifications', label: 'Certifications', icon: BookOpen, count: profile.certifications?.length || 0 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 rounded-2xl flex items-center gap-2.5 whitespace-nowrap text-xs font-bold transition-all border ${
                isActive
                  ? 'bg-gradient-to-r from-primary to-primary-hover text-white shadow-md scale-[1.02] border-primary'
                  : isDark
                    ? 'bg-[#252525]/80 text-[#B5ADA1] hover:text-[#F5F0E8] hover:bg-[#303030] border-[rgba(198,161,106,0.2)]'
                    : 'bg-[#F0E7D9] text-[#625F58] hover:text-[#202333] hover:bg-[#EAE2D5] border-[#DCCBB1]'
              }`}
            >
              <Icon className="w-4 h-4 text-primary" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  isActive 
                    ? 'bg-black/20 text-white' 
                    : isDark ? 'bg-[#1D1D1D] text-[#8C8478]' : 'bg-[#F0E7D9] text-[#625B50]'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content */}
      <div className="space-y-6">
        
        {/* TAB 1: BASIC INFO & SKILLS */}
        {activeTab === 'basic' && (
          <div className="space-y-6">
            
            {/* Academic Information Card */}
            <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-[#B88952]/20 pb-4">
                <div className={`p-2.5 rounded-2xl border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Academic Details</h3>
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Core candidate identification and university background</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input type="text" name="full_name" value={profile.full_name || ''} onChange={handleChange} placeholder="e.g. Alex Morgan" className="glass-input" />
                </div>
                <div>
                  <label className={labelClass}>USN / Student ID</label>
                  <input type="text" name="usn" value={profile.usn || ''} onChange={handleChange} placeholder="e.g. 1NH21AI045" className="glass-input" />
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input type="email" name="email" value={profile.email || ''} onChange={handleChange} placeholder="e.g. alex@university.edu" className="glass-input" />
                </div>
                <div>
                  <label className={labelClass}>Department</label>
                  <input type="text" name="department" value={profile.department || ''} onChange={handleChange} placeholder="e.g. Computer Science" className="glass-input" />
                </div>
                <div>
                  <label className={labelClass}>Branch / Specialization</label>
                  <input type="text" name="branch" value={profile.branch || ''} onChange={handleChange} placeholder="e.g. Artificial Intelligence" className="glass-input" />
                </div>
                <div>
                  <label className={labelClass}>Semester</label>
                  <select name="semester" value={profile.semester || ''} onChange={handleChange} className="glass-input cursor-pointer">
                    <option value="" className="bg-white text-[#202333] dark:bg-[#0D1224] dark:text-white">Select Semester</option>
                    {[1,2,3,4,5,6,7,8].map(s => (
                      <option key={s} value={s} className="bg-white text-[#202333] dark:bg-[#0D1224] dark:text-white">Semester {s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Cumulative CGPA</label>
                  <input type="number" step="0.01" min="0" max="10" name="cgpa" value={profile.cgpa || ''} onChange={handleChange} placeholder="e.g. 8.75" className="glass-input" />
                </div>
              </div>
            </div>

            {/* Technical Profile Card */}
            <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-[#B88952]/20 pb-4">
                <div className={`p-2.5 rounded-2xl border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}>
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Technical Profile & Skills</h3>
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Technical competencies, problem-solving proficiency, and coding profiles</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="col-span-1 md:col-span-2">
                  <SkillSelector 
                    value={profile.technical_skills || ''} 
                    onChange={(newSkills) => setProfile(prev => ({ ...prev, technical_skills: newSkills }))} 
                    label="Technical Skills"
                    type="skills"
                    placeholder="Search skills (e.g. Python, React, SQL)..."
                    customPlaceholder="Enter a custom skill (e.g. Spring Boot)"
                  />
                  <p className="text-[11px] text-[#625B50] dark:text-[#A7A29A] mt-2">
                    Select your technical proficiencies or add custom skills. These are normalized into standardized competency vectors.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>DSA Level (Data Structures & Algorithms)</label>
                  <select name="dsa_level" value={profile.dsa_level || ''} onChange={handleChange} className="glass-input cursor-pointer">
                    <option value="" className="bg-[#171717] text-[#F3EBDD]">Select DSA Proficiency</option>
                    <option value="Beginner" className="bg-[#171717] text-[#F3EBDD]">Beginner (Arrays, Strings, Linked Lists)</option>
                    <option value="Intermediate" className="bg-[#171717] text-[#F3EBDD]">Intermediate (Trees, Graphs, Recursion, DP Basics)</option>
                    <option value="Advanced" className="bg-[#171717] text-[#F3EBDD]">Advanced (Complex DP, Segment Trees, Advanced Graphs)</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Primary Coding Platform</label>
                  <input type="text" name="coding_platform" value={profile.coding_platform || ''} onChange={handleChange} placeholder="LeetCode, Codeforces, HackerRank" className="glass-input" />
                </div>

                <div>
                  <label className={labelClass}>LeetCode Profile / Score</label>
                  <input type="text" name="leetcode_score" value={profile.leetcode_score || ''} onChange={handleChange} placeholder="e.g. 350+ solved, Rating 1680" className="glass-input" />
                </div>

                <div>
                  <label className={labelClass}>HackerRank Profile / Badges</label>
                  <input type="text" name="hackerrank_score" value={profile.hackerrank_score || ''} onChange={handleChange} placeholder="e.g. 5-Star Problem Solving" className="glass-input" />
                </div>
              </div>
            </div>

            {/* Links & Career Goals Card */}
            <div className="glass-card p-6 md:p-8 rounded-3xl space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-[#B88952]/20 pb-4">
                <div className={`p-2.5 rounded-2xl border ${isDark ? "bg-[#B88952]/15 text-[#D4AF78] border-[#B88952]/30" : "bg-[#7E5824]/10 text-[#7E5824] border-[#7E5824]/30"}`}>
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Career Goals & Portfolio</h3>
                  <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Target employment trajectory and verified public links</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className={labelClass}>
                    <Github className={`w-3.5 h-3.5 inline mr-1 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> GitHub URL
                  </label>
                  <input type="url" name="github_url" value={profile.github_url || ''} onChange={handleChange} placeholder="https://github.com/username" className="glass-input" />
                </div>

                <div>
                  <label className={labelClass}>
                    <Linkedin className={`w-3.5 h-3.5 inline mr-1 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} /> LinkedIn Profile URL
                  </label>
                  <input type="url" name="linkedin_url" value={profile.linkedin_url || ''} onChange={handleChange} placeholder="https://linkedin.com/in/username" className="glass-input" />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className={labelClass}>Preferred Target Job Role</label>
                  <input 
                    type="text" 
                    list="job-roles" 
                    name="preferred_job_role" 
                    value={profile.preferred_job_role || ''} 
                    onChange={handleChange} 
                    placeholder="Search or choose a target role (e.g. Full Stack Developer, AI Engineer)..." 
                    className="glass-input" 
                    autoComplete="off" 
                  />
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className={labelClass}>Career Interests & Aspirations</label>
                  <textarea 
                    rows="3" 
                    name="career_interests" 
                    value={profile.career_interests || ''} 
                    onChange={handleChange} 
                    placeholder="Briefly describe your career aspirations, favorite technical challenges, and industries of interest..." 
                    className="glass-input resize-none" 
                  />
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Student Projects</h3>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Hands-on technical implementations contributing to domain mastery</p>
              </div>
              <button 
                onClick={() => addItem('projects', { project_name: '', technology: '', description: '', github_link: '' })}
                className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
              >
                <Plus className="w-4 h-4" /> Add Project
              </button>
            </div>

            <AnimatePresence>
              {profile.projects?.map((proj, idx) => (
                <div 
                  key={idx} 
                  className="glass-card p-6 rounded-3xl relative border border-[#B88952]/25 group space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#B88952]/15 pb-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'}`}>
                      Project #{idx + 1}
                    </span>
                    <button 
                      onClick={() => removeItem('projects', idx)} 
                      className={`p-1.5 rounded-lg hover:text-[#F16C83] transition-colors ${isDark ? "text-[#A7A29A] hover:bg-[#35291F]" : "text-[#625B50] hover:bg-[#F0E7D9]"}`}
                      title="Remove this project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Project Name</label>
                        <input 
                          type="text" 
                          value={proj.project_name || ''} 
                          onChange={(e) => handleItemChange('projects', idx, 'project_name', e.target.value)} 
                          placeholder="e.g. AI Career Copilot" 
                          className="glass-input" 
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Repository or Live URL</label>
                        <input 
                          type="text" 
                          value={proj.github_link || ''} 
                          onChange={(e) => handleItemChange('projects', idx, 'github_link', e.target.value)} 
                          placeholder="https://github.com/username/project" 
                          className="glass-input" 
                        />
                      </div>
                    </div>

                    <div>
                      <SkillSelector 
                        value={proj.technology || ''} 
                        onChange={(newTechs) => handleItemChange('projects', idx, 'technology', newTechs)} 
                        label="Technologies Used"
                        type="technologies"
                        placeholder="Search technologies (e.g. React, Node.js, Docker)..."
                        customPlaceholder="Enter custom technology (e.g. WebSockets, Redis)"
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Description & Architecture Highlights</label>
                      <textarea 
                        rows="2" 
                        value={proj.description || ''} 
                        onChange={(e) => handleItemChange('projects', idx, 'description', e.target.value)} 
                        placeholder="Describe system design, algorithms used, and outcomes achieved..." 
                        className="glass-input resize-none" 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </AnimatePresence>

            {(!profile.projects || profile.projects.length === 0) && (
              <div className="glass-card p-10 rounded-3xl text-center space-y-3 border-dashed border-[#B88952]/30">
                <Code className={`w-10 h-10 mx-auto ${isDark ? 'text-[#D4AF78] opacity-70' : 'text-[#7E5824]'}`} />
                <h4 className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD]">No Projects Added Yet</h4>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A] max-w-sm mx-auto">
                  Adding projects demonstrates practical skill application and contributes up to 15% towards your Profile Completion.
                </p>
                <button 
                  onClick={() => addItem('projects', { project_name: '', technology: '', description: '', github_link: '' })}
                  className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
                >
                  <Plus className="w-4 h-4" /> Add First Project
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: INTERNSHIPS */}
        {activeTab === 'internships' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Internships & Professional Experience</h3>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Industry experience, responsibilities, and team contributions</p>
              </div>
              <button 
                onClick={() => addItem('internships', { company: '', role: '', start_date: '', end_date: '', duration: '', description: '', is_ongoing: false })}
                className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
              >
                <Plus className="w-4 h-4" /> Add Internship
              </button>
            </div>

            <AnimatePresence>
              {profile.internships?.map((intern, idx) => (
                <div 
                  key={idx} 
                  className="glass-card p-6 rounded-3xl relative border border-[#B88952]/25 group space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#B88952]/15 pb-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'}`}>
                      Experience #{idx + 1}
                    </span>
                    <button 
                      onClick={() => removeItem('internships', idx)} 
                      className={`p-1.5 rounded-lg hover:text-[#F16C83] transition-colors ${isDark ? "text-[#A7A29A] hover:bg-[#35291F]" : "text-[#625B50] hover:bg-[#F0E7D9]"}`}
                      title="Remove this internship"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Company Name</label>
                      <input 
                        type="text" 
                        value={intern.company || ''} 
                        onChange={(e) => handleItemChange('internships', idx, 'company', e.target.value)} 
                        placeholder="e.g. Acme Innovations" 
                        className="glass-input" 
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Role Title</label>
                      <input 
                        type="text" 
                        value={intern.role || ''} 
                        onChange={(e) => handleItemChange('internships', idx, 'role', e.target.value)} 
                        placeholder="e.g. Software Engineering Intern" 
                        className="glass-input" 
                      />
                    </div>

                    {/* Start Date */}
                    <div>
                      <label className={labelClass}>
                        <span className="flex items-center gap-1.5">
                          <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                          Start Date
                        </span>
                      </label>
                      <input 
                        type="date" 
                        value={intern.start_date || ''} 
                        onChange={(e) => handleItemChange('internships', idx, 'start_date', e.target.value)} 
                        className="glass-input" 
                      />
                    </div>

                    {/* End Date & Ongoing Checkbox */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold text-[#625B50] dark:text-[#DCCDB8] uppercase tracking-wider flex items-center gap-1.5 font-display">
                          <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                          End Date
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer text-xs font-medium text-[#625B50] dark:text-[#A7A29A] hover:text-[#F3EBDD] transition-colors">
                          <input 
                            type="checkbox" 
                            checked={!!intern.is_ongoing} 
                            onChange={(e) => handleInternshipOngoingToggle(idx, e.target.checked)} 
                            className="rounded accent-[#B88952] w-3.5 h-3.5 cursor-pointer" 
                          />
                          <span>Ongoing / Current</span>
                        </label>
                      </div>
                      <input 
                        type="date" 
                        value={intern.is_ongoing ? '' : (intern.end_date || '')} 
                        disabled={!!intern.is_ongoing} 
                        onChange={(e) => handleItemChange('internships', idx, 'end_date', e.target.value)} 
                        className={`glass-input ${intern.is_ongoing ? 'opacity-40 cursor-not-allowed bg-white/[0.02]' : ''}`} 
                      />
                    </div>

                    {/* Inline Date Chronological Error Warning */}
                    {intern.start_date && intern.end_date && !intern.is_ongoing && intern.end_date < intern.start_date && (
                      <div className="col-span-1 md:col-span-2 flex items-center gap-2 text-[#F16C83] text-xs bg-[#F16C83]/10 px-3.5 py-2 rounded-xl border border-[#F16C83]/20">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>End Date ({intern.end_date}) cannot be earlier than Start Date ({intern.start_date}). Please correct the date range.</span>
                      </div>
                    )}

                    {/* Duration / Status Pill Indicator */}
                    <div className="col-span-1 md:col-span-2 flex flex-wrap items-center gap-2">
                      {intern.is_ongoing ? (
                        <div className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30" : "text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30"}`}>
                          <span className={`w-2 h-2 rounded-full animate-pulse ${isDark ? "bg-[#D4AF78]" : "bg-[#7E5824]"}`} />
                          <span>Status: Ongoing ({intern.start_date ? `${intern.start_date} to Present` : 'Currently active'})</span>
                        </div>
                      ) : (intern.start_date && intern.end_date && intern.end_date >= intern.start_date) ? (
                        <div className={`text-xs font-medium px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#F3EBDD] bg-[#35291F] border-[#B88952]/30" : "text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]"}`}>
                          <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                          <span>Duration: {intern.start_date} to {intern.end_date}</span>
                        </div>
                      ) : intern.duration ? (
                        <div className={`text-xs font-medium px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${isDark ? "text-[#A7A29A] bg-[#222222]/80 border-[#B88952]/20" : "text-[#202333] bg-[#F0E7D9] border-[#DCCBB1]"}`}>
                          <Calendar className={`w-3.5 h-3.5 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
                          <span>Saved Duration: {intern.duration}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="col-span-1 md:col-span-2">
                      <label className={labelClass}>Responsibilities & Accomplishments</label>
                      <textarea 
                        rows="2" 
                        value={intern.description || ''} 
                        onChange={(e) => handleItemChange('internships', idx, 'description', e.target.value)} 
                        placeholder="Detail the technologies you built with, impact on products, and milestones achieved..." 
                        className="glass-input resize-none" 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </AnimatePresence>

            {(!profile.internships || profile.internships.length === 0) && (
              <div className="glass-card p-10 rounded-3xl text-center space-y-3 border-dashed border-[#B88952]/30">
                <Briefcase className={`w-10 h-10 mx-auto ${isDark ? 'text-[#D4AF78] opacity-70' : 'text-[#7E5824]'}`} />
                <h4 className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD]">No Internships Added Yet</h4>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A] max-w-sm mx-auto">
                  Recording corporate experience contributes 10% to your Profile Completion and enhances soft skill evaluation.
                </p>
                <button 
                  onClick={() => addItem('internships', { company: '', role: '', start_date: '', end_date: '', duration: '', description: '', is_ongoing: false })}
                  className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
                >
                  <Plus className="w-4 h-4" /> Add Internship
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CERTIFICATIONS */}
        {activeTab === 'certifications' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#202333] dark:text-[#F3EBDD]">Certifications & Credentials</h3>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A]">Verified external accreditations from Coursera, AWS, Google, etc.</p>
              </div>
              <button 
                onClick={() => addItem('certifications', { certificate_name: '', platform: '' })}
                className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
              >
                <Plus className="w-4 h-4" /> Add Certification
              </button>
            </div>

            <AnimatePresence>
              {profile.certifications?.map((cert, idx) => (
                <div 
                  key={idx} 
                  className="glass-card p-6 rounded-3xl relative border border-[#B88952]/25 group space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#B88952]/15 pb-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border font-display ${isDark ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30'}`}>
                      Certification #{idx + 1}
                    </span>
                    <button 
                      onClick={() => removeItem('certifications', idx)} 
                      className={`p-1.5 rounded-lg hover:text-[#F16C83] transition-colors ${isDark ? "text-[#A7A29A] hover:bg-[#35291F]" : "text-[#625B50] hover:bg-[#F0E7D9]"}`}
                      title="Remove certification"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Certificate Name</label>
                      <input 
                        type="text" 
                        value={cert.certificate_name || ''} 
                        onChange={(e) => handleItemChange('certifications', idx, 'certificate_name', e.target.value)} 
                        placeholder="e.g. AWS Certified Solutions Architect" 
                        className="glass-input" 
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Platform / Issuing Authority</label>
                      <input 
                        type="text" 
                        value={cert.platform || ''} 
                        onChange={(e) => handleItemChange('certifications', idx, 'platform', e.target.value)} 
                        placeholder="e.g. Amazon Web Services, Coursera, DeepLearning.AI" 
                        className="glass-input" 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </AnimatePresence>

            {(!profile.certifications || profile.certifications.length === 0) && (
              <div className="glass-card p-10 rounded-3xl text-center space-y-3 border-dashed border-[#B88952]/30">
                <BookOpen className={`w-10 h-10 mx-auto ${isDark ? 'text-[#D4AF78] opacity-70' : 'text-[#7E5824]'}`} />
                <h4 className="font-display text-base font-bold text-[#202333] dark:text-[#F3EBDD]">No Certifications Recorded</h4>
                <p className="text-xs text-[#625B50] dark:text-[#A7A29A] max-w-sm mx-auto">
                  Adding accredited certifications reinforces specialized competencies and completes your profile.
                </p>
                <button 
                  onClick={() => addItem('certifications', { certificate_name: '', platform: '' })}
                  className="bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] text-[#F3EBDD] text-xs font-bold px-5 py-2.5 rounded-xl transition-all inline-flex items-center gap-2 shadow-[0_4px_16px_rgba(184,137,82,0.3)] border border-[#D4AF78]/40"
                >
                  <Plus className="w-4 h-4" /> Add Certification
                </button>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Sticky Bottom Save Action Bar */}
      <div className="glass-card p-4 md:p-5 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40 shadow-2xl border border-slate-200 dark:border-[#B88952]/30">
        <div className="flex items-center gap-2">
          {error && (
            <div className="flex items-center gap-2 text-[#F16C83] text-xs bg-[#F16C83]/10 px-3 py-1.5 rounded-xl border border-[#F16C83]/20">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-xl border ${
              isDark 
                ? 'text-[#D4AF78] bg-[#B88952]/15 border-[#B88952]/30' 
                : 'text-[#7E5824] bg-[#7E5824]/10 border-[#7E5824]/30 font-semibold'
            }`}>
              <CheckCircle2 className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]'}`} />
              <span>{success}</span>
            </div>
          )}
          {!error && !success && (
            <span className="text-xs text-[#625B50] dark:text-[#A7A29A]">
              All changes are synced directly to PostgreSQL and the AI competency pipeline.
            </span>
          )}
        </div>

        <button 
          onClick={handleSave} 
          disabled={saving}
          className="w-full sm:w-auto bg-gradient-to-r from-[#B88952] to-[#A07340] hover:from-[#A07340] hover:to-[#8E6334] disabled:opacity-50 text-[#F3EBDD] font-bold py-3 px-8 rounded-2xl shadow-[0_4px_20px_rgba(184,137,82,0.35)] border border-[#D4AF78]/40 transition-all flex items-center justify-center gap-2.5 text-sm"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin text-[#F3EBDD]" /> : <Save className="w-4 h-4 text-[#F3EBDD]" />}
          <span>{saving ? 'Updating...' : 'Save Profile Changes'}</span>
        </button>
      </div>

    </div>
  );
}

