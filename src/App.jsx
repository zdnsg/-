import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  ChevronDown, 
  ChevronUp, 
  Trash2, 
  Edit2, 
  User, 
  Download, 
  Upload, 
  X,
  Save
} from 'lucide-react';

// --- 初始模拟数据 ---
const INITIAL_CONTACTS = [
  {
    id: 1,
    name: "李明",
    phone: "13800138000",
    email: "liming@example.com",
    address: "北京市海淀区学院路 100 号",
    social: "@liming_dev (GitHub)",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
    isFavorite: true, 
    tags: ["组长", "重要"],
    notes: "软件工程课代表，周三下午有空。",
    jobTitle: "班长"
  },
  {
    id: 2,
    name: "Sarah Chen",
    phone: "13912345678",
    email: "sarah@design.co",
    address: "上海市静安区",
    social: "weibo.com/sarah",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    isFavorite: false,
    tags: ["设计师"],
    notes: "UI 设计作业找她",
    jobTitle: "宣传委员"
  }
];

export default function App() {
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentContact, setCurrentContact] = useState(null); 
  const [filterType, setFilterType] = useState('all');
  
  const fileInputRef = useRef(null);

  // --- 筛选与收藏逻辑 ---
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            contact.phone.includes(searchTerm);
      const matchesType = filterType === 'favorites' ? contact.isFavorite : true;
      return matchesSearch && matchesType;
    });
  }, [contacts, searchTerm, filterType]);

  const handleSaveContact = (contactData) => {
    if (currentContact) {
      setContacts(prev => prev.map(c => c.id === currentContact.id ? { ...contactData, id: c.id } : c));
    } else {
      setContacts(prev => [...prev, { ...contactData, id: Date.now(), isFavorite: false }]);
    }
    setIsModalOpen(false);
    setCurrentContact(null);
  };

  const handleDelete = (id) => {
    if (window.confirm("确定要删除这位联系人吗？")) {
      setContacts(prev => prev.filter(c => c.id !== id));
    }
  };

  const toggleFavorite = (id) => {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
    ));
  };

  // --- 修复功能 2：导出功能 (解决 Excel 科学计数法问题) ---
  const exportCSV = () => {
    const BOM = "\uFEFF"; 
    const headers = "Name,Phone,Email,Address,Social,Notes,Tags\n";
    
    const rows = contacts.map(c => {
      const tags = c.tags ? c.tags.join(';') : '';
      const clean = (str) => `"${(str || '').replace(/"/g, '""')}"`;
      
      // 【关键修改】在电话号码前加 \t (制表符)
      // 这会告诉 Excel："请把这一格当成纯文本，不要自动转成科学计数法"
      const cleanPhone = (str) => `"\t${(str || '').replace(/"/g, '""')}"`;
      
      return `${clean(c.name)},${cleanPhone(c.phone)},${clean(c.email)},${clean(c.address)},${clean(c.social)},${clean(c.notes)},${clean(tags)}`;
    }).join("\n");
    
    const blob = new Blob([BOM + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "通讯录_导出.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- 修复功能 3：导入功能 (兼容 \t 制表符) ---
  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const lines = text.split('\n');
        
        const newContacts = lines.slice(1)
          .filter(line => line.trim())
          .map((line, index) => {
            const cols = line.split(',').map(col => col.replace(/^"|"$/g, ''));
            
            return {
              id: Date.now() + index,
              name: cols[0] || '导入联系人',
              // 【关键修改】导入时去掉可能存在的 \t 和空格
              phone: cols[1] ? cols[1].trim() : '', 
              email: cols[2] || '',
              address: cols[3] || '',
              social: cols[4] || '',
              notes: cols[5] || '',
              tags: cols[6] ? cols[6].split(';') : [],
              isFavorite: false,
              avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`
            };
          });

        if (newContacts.length > 0) {
          setContacts(prev => [...prev, ...newContacts]);
          alert(`成功导入 ${newContacts.length} 位联系人！`);
        }
      } catch (err) {
        alert("导入失败，文件格式可能有误。");
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-100">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".csv" 
        className="hidden" 
      />

      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <User className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
              极速通讯录 Pro
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={handleImportClick}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">导入</span>
            </button>
            <button 
              onClick={exportCSV}
              className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">导出</span>
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <button 
              onClick={() => { setCurrentContact(null); setIsModalOpen(true); }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">新建联系人</span>
              <span className="sm:hidden">新建</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="搜索姓名或电话..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm shrink-0">
            <button 
              onClick={() => setFilterType('all')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${filterType === 'all' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
            >
              全部 ({contacts.length})
            </button>
            <button 
              onClick={() => setFilterType('favorites')}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all flex items-center gap-2 ${filterType === 'favorites' ? 'bg-amber-50 text-amber-700' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Star className={`w-4 h-4 ${filterType === 'favorites' ? 'fill-amber-400 text-amber-400' : 'text-slate-400'}`} />
              特别关注
            </button>
          </div>
        </div>

        {filteredContacts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredContacts.map(contact => (
              <ContactCard 
                key={contact.id} 
                contact={contact} 
                onToggleFavorite={() => toggleFavorite(contact.id)}
                onDelete={() => handleDelete(contact.id)}
                onEdit={() => { setCurrentContact(contact); setIsModalOpen(true); }}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-500 text-lg">
              {filterType === 'favorites' ? '暂无收藏的联系人' : '没有找到联系人'}
            </p>
            {filterType === 'favorites' && (
              <button onClick={() => setFilterType('all')} className="mt-2 text-blue-600 hover:underline">
                返回全部列表
              </button>
            )}
          </div>
        )}
      </main>

      {isModalOpen && (
        <ContactModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          initialData={currentContact}
          onSave={handleSaveContact}
        />
      )}
    </div>
  );
}

function ContactCard({ contact, onToggleFavorite, onDelete, onEdit }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col">
      <div className="p-5 flex items-start gap-4">
        <div className="relative shrink-0 cursor-pointer" onClick={onToggleFavorite}>
          <img 
            src={contact.avatar || `https://ui-avatars.com/api/?name=${contact.name}&background=random`} 
            alt={contact.name} 
            className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-sm bg-slate-100"
          />
          <div className={`absolute -bottom-1 -right-1 p-1.5 rounded-full shadow-sm border transition-colors ${contact.isFavorite ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-100 group-hover:bg-slate-50'}`}>
            <Star className={`w-3.5 h-3.5 ${contact.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-bold text-lg text-slate-900 truncate">{contact.name}</h3>
              <p className="text-sm text-slate-500">{contact.jobTitle || '未填写职位'}</p>
            </div>
            <div className="flex gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={onEdit} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={onDelete} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="font-medium font-mono text-sm">{contact.phone}</span>
            </div>
            {contact.email && (
              <div className="flex items-center gap-2 text-slate-600 text-sm">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="truncate">{contact.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`bg-slate-50 px-5 border-t border-slate-100 overflow-hidden transition-all duration-300 ${isExpanded ? 'max-h-80 py-4 opacity-100' : 'max-h-0 py-0 opacity-0'}`}>
        <div className="space-y-3 text-sm">
          {contact.address && (
            <div className="flex gap-3">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="text-slate-600 break-words">{contact.address}</div>
            </div>
          )}
          {contact.social && (
            <div className="flex gap-3">
              <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div className="text-blue-600 break-words font-medium">{contact.social}</div>
            </div>
          )}
          {contact.notes && (
            <div className="flex gap-3">
              <div className="w-4 flex justify-center shrink-0 mt-0.5">
                <span className="block w-1.5 h-1.5 rounded-full bg-slate-300"></span>
              </div>
              <div className="text-slate-500 italic">"{contact.notes}"</div>
            </div>
          )}
          {contact.tags && contact.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2 pl-7">
              {contact.tags.map((tag, i) => (
                <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 text-xs text-slate-600 rounded-md">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <button onClick={() => setIsExpanded(!isExpanded)} className="w-full py-2 bg-white border-t border-slate-100 text-xs font-medium text-slate-500 hover:text-blue-600 hover:bg-slate-50 transition-colors flex items-center justify-center gap-1">
        {isExpanded ? <>收起信息 <ChevronUp className="w-3 h-3" /></> : <>查看更多 <ChevronDown className="w-3 h-3" /></>}
      </button>
    </div>
  );
}

function ContactModal({ isOpen, onClose, initialData, onSave }) {
  const [formData, setFormData] = useState({
    name: '', phone: '', email: '', jobTitle: '', 
    address: '', social: '', notes: '', tags: '', avatar: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        tags: initialData.tags ? initialData.tags.join(', ') : ''
      });
    } else {
      setFormData({
        name: '', phone: '', email: '', jobTitle: '', 
        address: '', social: '', notes: '', tags: '',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`
      });
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg relative z-10 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">{initialData ? '编辑联系人' : '新建联系人'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-6 h-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto custom-scrollbar">
          <div className="flex gap-6 mb-6">
            <div className="shrink-0 flex flex-col items-center gap-2">
              <img src={formData.avatar} alt="Avatar" className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200" />
              <button type="button" onClick={() => setFormData({...formData, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Math.random()}`})} className="text-xs text-blue-600 hover:underline">随机头像</button>
            </div>
            <div className="flex-1 space-y-4">
               <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">姓名 <span className="text-red-500">*</span></label>
                <input required type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">职位</label>
                <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.jobTitle} onChange={e => setFormData({...formData, jobTitle: e.target.value})} />
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">手机号码 <span className="text-red-500">*</span></label>
                <input required type="tel" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">电子邮箱</label>
                <input type="email" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">社交账号 / 个人主页</label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                  placeholder="例如: weibo.com/zhangsan"
                  value={formData.social} onChange={e => setFormData({...formData, social: e.target.value})} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">详细地址</label>
              <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">备注</label>
              <textarea rows="2" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">标签 (逗号分隔)</label>
              <input type="text" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="例如: 朋友, 紧急" />
            </div>
          </div>
          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors">取消</button>
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-sm flex items-center gap-2 transition-colors">
              <Save className="w-4 h-4" /> 保存联系人
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}