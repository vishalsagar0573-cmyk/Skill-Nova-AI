import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, CheckCircle2, Loader2, BrainCircuit, FileText, 
  AlertCircle, ArrowRight, ShieldCheck, Cpu, RefreshCw, X
} from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

export default function ProfileForm() {
  const { isDark } = useTheme();
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const validateAndSetFile = (selected) => {
    if (!selected) return;
    const allowedExtensions = ['.pdf', '.doc', '.docx'];
    const fileExt = selected.name.substring(selected.name.lastIndexOf('.')).toLowerCase();
    
    if (!allowedExtensions.includes(fileExt)) {
      setError('Please upload a valid PDF or Word document (.pdf, .doc, .docx).');
      setFile(null);
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      setError('File size exceeds the 10MB limit. Please upload a smaller document.');
      setFile(null);
      return;
    }

    setFile(selected);
    setError('');
    setUploadSuccess(false);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    validateAndSetFile(selected);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a resume file first.');
      return;
    }

    setUploading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post('http://localhost:8000/api/resume/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadSuccess(true);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload and parse resume. Please ensure the document is readable and try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    setGenerating(true);
    setError('');
    try {
      await axios.post('http://localhost:8000/api/competency-profile/generate');
      navigate('/competency-profile');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to synthesize competency profile. Please ensure you have completed your Student Profile.');
      setGenerating(false);
    }
  };

  const resetSelection = () => {
    setFile(null);
    setUploadSuccess(false);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Determine active pipeline stage
  const currentStage = generating ? 4 : uploadSuccess ? 3 : uploading ? 2 : file ? 1 : 0;

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl min-h-[85vh] flex flex-col justify-center">
      {/* Page Header */}
      <div className="text-center mb-8">
        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold mb-3 font-display border ${
          isDark
            ? 'bg-primary/15 border-primary/30 text-primary'
            : 'bg-[#986D32]/10 border-[#986D32]/30 text-[#7E5824]'
        }`}>
          <Cpu className="w-3.5 h-3.5" />
          <span>Stage 2 • Resume Intelligence Ingestion</span>
        </div>
        <h1 className={`font-display text-3xl md:text-4xl font-extrabold tracking-tight mb-3 ${
          isDark ? 'text-[#F5F0E8]' : 'text-[#202333]'
        }`}>
          Resume <span className="gradient-text">Intelligence Parser</span>
        </h1>
        <p className={`text-sm md:text-base max-w-2xl mx-auto leading-relaxed ${
          isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'
        }`}>
          Upload your resume in PDF or Word format. Our multi-stage lexical parser extracts technical proficiencies, work history, and project milestones to fuse with your academic metrics into a normalized competency profile.
        </p>
      </div>

      {/* 4-Stage Ingestion Pipeline Progress */}
      <div className={`rounded-2xl p-4 md:p-5 mb-8 border transition-all ${
        isDark ? 'glass-card border-border' : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-sm'
      }`}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { step: 1, title: 'Document Selection', desc: file ? file.name : 'Select PDF/DOCX' },
            { step: 2, title: 'Text Extraction', desc: uploading ? 'Processing stream...' : uploadSuccess ? 'Extracted' : 'Awaiting file' },
            { step: 3, title: 'Skill Normalization', desc: uploadSuccess ? 'Taxonomy aligned' : 'Pending parsing' },
            { step: 4, title: 'Competency Fusion', desc: generating ? 'Synthesizing...' : 'Final map sync' },
          ].map((s) => {
            const isCompleted = currentStage > s.step;
            const isCurrent = currentStage === s.step;
            return (
              <div 
                key={s.step} 
                className={`p-3.5 rounded-xl border transition-all ${
                  isCurrent 
                    ? isDark
                      ? 'bg-gradient-to-r from-[#C6A16A]/25 to-[#D4AF78]/15 border-[#D4AF78]/50 shadow-[0_4px_16px_rgba(198,161,106,0.25)]'
                      : 'bg-[#FFFCF6] border-[#7E5824] shadow-sm ring-1 ring-[#7E5824]/40'
                    : isCompleted
                      ? isDark
                        ? 'bg-[#252525] border-[rgba(198,161,106,0.3)]'
                        : 'bg-[#F0E7D9] border-[#DCCBB1]'
                      : isDark
                        ? 'bg-[#1D1D1D]/70 border-[rgba(198,161,106,0.12)] opacity-70'
                        : 'bg-[#FFFCF6] border-[#DCCBB1]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isCurrent 
                      ? isDark ? 'bg-[#C6A16A] text-[#111111] animate-pulse' : 'bg-[#7E5824] text-white animate-pulse font-bold'
                      : isCompleted
                        ? isDark ? 'bg-[#D4AF78] text-[#111111]' : 'bg-emerald-600 text-white'
                        : isDark ? 'bg-[#252525] text-[#8C8478]' : 'bg-[#F0E7D9] text-[#202333] border border-[#DCCBB1]'
                  }`}>
                    {isCompleted ? '✓' : s.step}
                  </div>
                  <span className={`text-xs font-bold truncate ${
                    isCurrent 
                      ? isDark ? 'text-[#F5F0E8]' : 'text-[#202333]' 
                      : isCompleted 
                        ? isDark ? 'text-[#D4AF78]' : 'text-[#7E5824]' 
                        : isDark ? 'text-[#B5ADA1]' : 'text-[#202333]'
                  }`}>
                    {s.title}
                  </span>
                </div>
                <p className={`text-[11px] truncate pl-7 ${isDark ? 'text-[#B5ADA1]' : 'text-[#625B50]'}`}>{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Upload Zone */}
      <div className="glass-card rounded-3xl p-6 md:p-10 border border-border relative overflow-hidden shadow-2xl mb-8">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[90px] -z-10 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] -z-10 pointer-events-none" />

        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          id="resume-upload" 
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onChange={handleFileChange}
        />

        {/* Upload Container */}
        {!uploadSuccess ? (
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 md:p-12 flex flex-col items-center justify-center text-center transition-all ${
              isDragging 
                ? isDark
                  ? 'border-[#D4AF78] bg-[#C6A16A]/15 scale-[1.01]'
                  : 'border-[#B58B52] bg-[#B58B52]/10 scale-[1.01]'
                : isDark
                  ? 'border-[rgba(198,161,106,0.3)] bg-[#252525]/70 hover:bg-[#252525] hover:border-[#D4AF78]/50'
                  : 'border-[#DCCBB1] bg-[#FFFCF6] hover:bg-[#F8F4EC] hover:border-[#B58B52]/50'
            }`}
          >
            {/* Center Icon */}
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-5 shadow-md border ${
              isDark 
                ? 'bg-gradient-to-br from-[#C6A16A]/20 to-[#252525] border-[#C6A16A]/35 text-[#D4AF78]'
                : 'bg-gradient-to-br from-[#B58B52]/15 to-[#F0E7D9] border-[#DCCBB1] text-[#7E5824]'
            }`}>
              <UploadCloud className="w-10 h-10" />
            </div>

            <h3 className="font-display text-xl font-bold text-text-main mb-2">
              {isDragging ? 'Drop resume file here' : 'Upload your Resume'}
            </h3>
            <p className="text-text-secondary text-sm max-w-md mb-6 leading-relaxed">
              Drag and drop your file here, or click browse to select from your device. Supported formats: PDF, DOC, or DOCX up to 10MB.
            </p>

            {/* Selected File Badge */}
            {file && (
              <div className={`mb-6 flex items-center gap-3 px-4 py-2.5 rounded-xl border max-w-md w-full justify-between ${
                isDark 
                  ? 'bg-[#252525] border-[rgba(198,161,106,0.3)]'
                  : 'bg-[#F0E7D9] border-[#DCCBB1]'
              }`}>
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <FileText className="w-5 h-5 text-primary shrink-0" />
                  <div className="text-left overflow-hidden">
                    <p className="text-xs font-semibold text-text-main truncate">{file.name}</p>
                    <p className="text-[11px] text-text-secondary">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={resetSelection} 
                  className={`p-1 rounded-lg text-text-secondary hover:text-red-500 transition-colors ${
                    isDark ? 'hover:bg-[#35291F]' : 'hover:bg-[#F0E7D9]'
                  }`}
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Button Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <label 
                htmlFor="resume-upload" 
                className={`px-6 py-2.5 rounded-xl border font-semibold text-xs md:text-sm transition-all cursor-pointer flex items-center gap-2 ${
                  isDark
                    ? 'bg-[#252525] hover:bg-[#303030] border-[rgba(198,161,106,0.3)] text-[#F5F0E8]'
                    : 'bg-[#F0E7D9] hover:bg-[#EAE2D5] border-[#DCCBB1] text-[#202333]'
                }`}
              >
                <FileText className="w-4 h-4 text-primary" />
                <span>{file ? 'Choose Different File' : 'Browse Files'}</span>
              </label>

              {file && (
                <button 
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-hover disabled:opacity-50 text-white font-bold text-xs md:text-sm transition-all shadow-md flex items-center gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Parsing & Extracting...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4 text-white" />
                      <span>Upload & Parse</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Succeeded State Card */
          <div className={`p-8 rounded-2xl border text-center flex flex-col items-center ${
            isDark
              ? 'bg-[#252525]/90 border-[rgba(198,161,106,0.4)]'
              : 'bg-[#FFFCF6] border-[#DCCBB1] shadow-md'
          }`}>
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-md border ${
              isDark 
                ? 'bg-[#C6A16A]/20 border-[#D4AF78]/50 text-[#D4AF78]'
                : 'bg-[#986D32]/10 border-[#986D32]/40 text-[#7E5824]'
            }`}>
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="font-display text-2xl font-bold text-text-main mb-2">
              Resume Uploaded & Parsed Successfully!
            </h3>
            <p className="text-text-secondary text-sm max-w-lg mb-6 leading-relaxed">
              We extracted skills, projects, and career experiences from <span className="text-text-main font-semibold">{file?.name}</span>. Now aggregate this with your verified Student Profile to build your Unified Competency Profile.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 w-full max-w-md">
              <button 
                type="button" 
                onClick={handleAnalyze}
                disabled={generating}
                className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-primary to-primary-hover text-white font-extrabold py-3.5 px-6 rounded-xl shadow-md transition-all text-sm"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Synthesizing Competencies...</span>
                  </>
                ) : (
                  <>
                    <BrainCircuit className="w-4 h-4 text-white" />
                    <span>Generate Unified Competency Profile</span>
                    <ArrowRight className="w-4 h-4 text-white" />
                  </>
                )}
              </button>

              <button 
                type="button" 
                onClick={resetSelection}
                className="text-xs text-text-secondary hover:text-primary transition-colors flex items-center gap-1.5 pt-1"
              >
                <RefreshCw className="w-3 h-3" /> Upload a different document
              </button>
            </div>
          </div>
        )}

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-red-500 mb-0.5">Ingestion Error</p>
                <p className="text-text-secondary">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Ingestion Intelligence Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-5 border border-border">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 text-primary">
            <Cpu className="w-4 h-4" />
          </div>
          <h4 className="font-display text-sm font-bold text-text-main mb-1.5">Lexical Skill Extraction</h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Extracts explicit technical languages, frameworks, developer tools, and certifications with exact keyword token matching.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-border">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 text-primary">
            <BrainCircuit className="w-4 h-4" />
          </div>
          <h4 className="font-display text-sm font-bold text-text-main mb-1.5">Taxonomy Normalization</h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Normalizes skill aliases (e.g., 'React.js' to 'React', 'py' to 'Python') to maintain consistency with the job market ontology.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-border">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center mb-3 text-primary">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="font-display text-sm font-bold text-text-main mb-1.5">Private Local Ingestion</h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Parsed resume files are handled securely within your local platform deployment with complete candidate data privacy.
          </p>
        </div>
      </div>
    </div>
  );
}
