import React, { useState } from 'react';
import { 
  FileText, Download, Trash2, Search, 
  Upload, FileCheck, Eye, Plus, Sparkles
} from 'lucide-react';

export const FilesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [files, setFiles] = useState([
    {
      id: 'f_1',
      name: 'Draft_Kontrak_MoU_OmniDesk_Berau.pdf',
      type: 'PDF Document',
      size: '2.4 MB',
      sender: 'Siska Putri (Telegram)',
      timestamp: 'Today, 09:30 AM',
      channel: 'Telegram Bot'
    },
    {
      id: 'f_2',
      name: 'Diagram_Kelistrikan_Solar_CCTV_Site_Utara.dwg',
      type: 'CAD Drawing',
      size: '8.1 MB',
      sender: 'Andi Tech Ops (WhatsApp 2)',
      timestamp: 'Today, 08:15 AM',
      channel: 'WhatsApp 2'
    },
    {
      id: 'f_3',
      name: 'Quotation_Paket_PTZ_8_Kamera_Berau.xlsx',
      type: 'Excel Sheet',
      size: '1.2 MB',
      sender: 'Super Admin (System Generated)',
      timestamp: 'Yesterday',
      channel: 'OmniDesk AI'
    },
    {
      id: 'f_4',
      name: 'Log_Telemetri_MPPT_Tower3.csv',
      type: 'CSV Data',
      size: '420 KB',
      sender: 'Field Gateway IoT',
      timestamp: 'Yesterday',
      channel: 'WhatsApp 2'
    }
  ]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSimulateUpload = () => {
    const newFile = {
      id: `f_${Date.now()}`,
      name: `Document_Upload_${Date.now().toString().slice(-4)}.pdf`,
      type: 'PDF Document',
      size: '1.8 MB',
      sender: 'Wahyu Ilahi (Uploaded)',
      timestamp: 'Just now',
      channel: 'Unified Storage'
    };
    setFiles([newFile, ...files]);
    triggerToast('File uploaded to S3-compatible cloud storage');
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
            Central repository for documents, PDF contracts, blueprints, and media exchanged across all 4 messaging channels.
          </p>
        </div>

        <button
          onClick={handleSimulateUpload}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer shrink-0"
        >
          <Upload size={16} />
          <span>Upload File</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search files by filename, sender, or channel..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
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
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                      <FileText size={16} />
                    </div>
                    <div>
                      <span className="font-bold text-white block">{file.name}</span>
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
                    <button
                      onClick={() => triggerToast(`Downloading ${file.name}...`)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                      title="Download"
                    >
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      </div>
    </div>
  );
};
