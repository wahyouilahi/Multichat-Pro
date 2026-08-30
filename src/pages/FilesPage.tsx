import React, { useState, useRef } from 'react';
import { 
  FileText, Download, Trash2, Search, 
  Upload, FileCheck, Eye, Plus, Sparkles, Check
} from 'lucide-react';
import { downloadFileBlob } from '../utils/downloadHelper';

interface FileItem {
  id: string;
  name: string;
  type: string;
  size: string;
  sender: string;
  timestamp: string;
  channel: string;
}

export const FilesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<FileItem[]>([
    {
      id: 'f_1',
      name: 'Draft_Kontrak_MoU_Berau_Coal.pdf',
      type: 'PDF Document',
      size: '2.4 MB',
      sender: 'Siska Putri (Telegram)',
      timestamp: 'Hari Ini, 09:30',
      channel: 'Telegram'
    },
    {
      id: 'f_2',
      name: 'Diagram_Kelistrikan_Solar_CCTV_Site_Utara.dwg',
      type: 'CAD Drawing',
      size: '8.1 MB',
      sender: 'Andi Tech Ops (WhatsApp 2)',
      timestamp: 'Hari Ini, 08:15',
      channel: 'WhatsApp #2'
    },
    {
      id: 'f_3',
      name: 'Quotation_Paket_PTZ_8_Kamera_Berau.xlsx',
      type: 'Excel Sheet',
      size: '1.2 MB',
      sender: 'Super Admin (System Generated)',
      timestamp: 'Kemarin, 16:40',
      channel: 'MultiChat Pro AI'
    },
    {
      id: 'f_4',
      name: 'Log_Telemetri_MPPT_Tower3.csv',
      type: 'CSV Data',
      size: '420 KB',
      sender: 'Field Gateway IoT',
      timestamp: 'Kemarin, 14:10',
      channel: 'WhatsApp #2'
    },
    {
      id: 'f_5',
      name: 'Executive_Summary_MultiChat_AI.pdf',
      type: 'PDF Document',
      size: '3.1 MB',
      sender: 'Wahyu Ilahi (Super Admin)',
      timestamp: '2 hari lalu',
      channel: 'Unified Storage'
    }
  ]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownload = (file: FileItem) => {
    triggerToast(`Mengunduh file: ${file.name}...`);
    downloadFileBlob(file.name, file.type);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const fileSize = (selectedFile.size / (1024 * 1024)).toFixed(1) + ' MB';
      const newFile: FileItem = {
        id: `f_${Date.now()}`,
        name: selectedFile.name,
        type: selectedFile.type || 'Custom Document',
        size: fileSize,
        sender: 'Wahyu Ilahi (Local Upload)',
        timestamp: 'Baru saja',
        channel: 'Unified Storage'
      };
      setFiles(prev => [newFile, ...prev]);
      triggerToast(`File ${selectedFile.name} berhasil diunggah ke repositori.`);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Hapus file "${name}" dari cloud repository?`)) {
      setFiles(prev => prev.filter(f => f.id !== id));
      triggerToast(`File ${name} telah dihapus.`);
    }
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.channel.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full h-full overflow-y-auto p-4 sm:p-6 md:p-8" id="files-page-container">
      <div className="max-w-7xl mx-auto space-y-6 pb-24">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-blue-600 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-2xl flex items-center gap-2 animate-in fade-in">
          <Sparkles size={16} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hidden File Input for Real Uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-1.5">
            <FileText size={14} />
            Unified Cloud Storage & Media Repository
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Files & Attachments
          </h1>
          <p className="text-xs text-slate-400">
            Pusat penyimpanan dokumen, kontrak MoU, blueprint teknik, dan lampiran chat dari WhatsApp, Telegram, dan AI Workspace.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
          id="btn-upload-file"
        >
          <Upload size={16} />
          <span>Upload File Baru</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari file berdasarkan nama file, pengirim, atau saluran..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-inner"
          id="input-search-files"
        />
      </div>

      {/* Files List Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                <th className="pb-3">File Name</th>
                <th className="pb-3">Source Channel</th>
                <th className="pb-3">Sender / Origin</th>
                <th className="pb-3">File Size</th>
                <th className="pb-3">Uploaded</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {filteredFiles.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Tidak ada file yang sesuai dengan pencarian.
                  </td>
                </tr>
              ) : (
                filteredFiles.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                        <FileText size={16} />
                      </div>
                      <div>
                        <span className="font-bold text-white block select-all">{file.name}</span>
                        <span className="text-[10px] text-slate-400">{file.type}</span>
                      </div>
                    </td>
                    <td className="py-3.5 text-slate-300 font-mono text-[11px]">
                      {file.channel}
                    </td>
                    <td className="py-3.5 text-slate-300">
                      {file.sender}
                    </td>
                    <td className="py-3.5 text-slate-400 font-mono">
                      {file.size}
                    </td>
                    <td className="py-3.5 text-slate-400 text-[11px] whitespace-nowrap">
                      {file.timestamp}
                    </td>
                    <td className="py-3.5 text-right space-x-2">
                      {/* REAL DOWNLOAD BUTTON */}
                      <button
                        onClick={() => handleDownload(file)}
                        className="p-2 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 transition-all cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
                        title="Unduh File Langsung"
                        id={`btn-download-${file.id}`}
                      >
                        <Download size={14} />
                        <span className="hidden sm:inline">Download</span>
                      </button>
                      <button
                        onClick={() => handleDelete(file.id, file.name)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 transition-all cursor-pointer inline-flex items-center"
                        title="Hapus File"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      </div>
    </div>
  );
};
