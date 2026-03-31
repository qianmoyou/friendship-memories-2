/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence, useMotionValue, useTransform } from "motion/react";
import React, { useState, useEffect, useRef } from "react";
import { 
  Heart, Sparkles, MessageSquareHeart, ChevronUp, Quote, 
  Plus, Edit2, Trash2, Download, Upload, X,
  Settings, Save, ChevronLeft, Image
} from "lucide-react";

interface Memory {
  id: number;
  url: string;
  title: string;
  description: string;
}

// 最大卡片数量限制
const MAX_MEMORIES = 15;

const DEFAULT_MEMORIES: Memory[] = [
  { 
    id: 1, 
    url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&h=1200&fit=crop", 
    title: "初见·惊鸿", 
    description: "那时的阳光正好，你笑起来的样子，比盛夏的微风还要温柔。有些遇见，注定是生命中最美的点缀。" 
  }
];

// LocalStorage 键名
const STORAGE_KEY = 'friendship-memories-data';
const BACKGROUND_KEY = 'friendship-memories-background';

// 预设背景图片
const PRESET_BACKGROUNDS = [
  {
    id: 'default',
    name: '默认',
    url: 'https://p3-pc-sign.douyinpic.com/tos-cn-i-dy/b62ce0c8e9b541a0970cfacabb358e34~tplv-dy-aweme-images:q75.webp?biz_tag=aweme_images&from=327834062&lk3s=138a59ce&s=PackSourceEnum_AWEME_DETAIL&sc=image&se=false&x-expires=1777438800&x-signature=g9eZKgye4lDyNGxNzy33i1A1cfI%3D'
  },
  {
    id: 'mountain',
    name: '山水',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920'
  },
  {
    id: 'lake',
    name: '湖光',
    url: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=1920'
  },
  {
    id: 'sunset',
    name: '夕阳',
    url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=1920'
  }
];

export default function App() {
  // 从 LocalStorage 加载数据
  const [memories, setMemories] = useState<Memory[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_MEMORIES;
  });
  
  // 背景图片状态
  const [currentBackground, setCurrentBackground] = useState(() => {
    const saved = localStorage.getItem(BACKGROUND_KEY);
    return saved || 'default';
  });
  
  const [activeIndex, setActiveIndex] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [editingMemory, setEditingMemory] = useState<Memory | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [showBackgroundSelector, setShowBackgroundSelector] = useState(false);
  const [customBackground, setCustomBackground] = useState<string | null>(() => {
    const saved = localStorage.getItem('friendship-memories-custom-background');
    return saved || null;
  });
  
  const dragY = useMotionValue(0);
  
  // 保存到 LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  }, [memories]);

  // 保存背景设置
  useEffect(() => {
    localStorage.setItem(BACKGROUND_KEY, currentBackground);
  }, [currentBackground]);

  // 保存自定义背景
  useEffect(() => {
    if (customBackground) {
      localStorage.setItem('friendship-memories-custom-background', customBackground);
    } else {
      localStorage.removeItem('friendship-memories-custom-background');
    }
  }, [customBackground]);

  // 处理自定义背景上传
  const handleCustomBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setCustomBackground(dataUrl);
        setCurrentBackground('custom');
        setShowBackgroundSelector(false);
      };
      reader.readAsDataURL(file);
    }
    event.target.value = '';
  };

  // 获取当前背景URL
  const getCurrentBackgroundUrl = () => {
    if (currentBackground === 'custom' && customBackground) {
      return customBackground;
    }
    return PRESET_BACKGROUNDS.find(bg => bg.id === currentBackground)?.url || PRESET_BACKGROUNDS[0].url;
  };
  
  const rotate = useTransform(dragY, [-200, 0, 200], [-5, 0, 5]);
  const scale = useTransform(dragY, [-200, 0, 200], [0.95, 1, 0.95]);
  const opacity = useTransform(dragY, [-150, 0, 150], [0.5, 1, 0.5]);

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.y < -100) {
      setActiveIndex((prev) => (prev + 1) % memories.length);
    } else if (info.offset.y > 100) {
      setActiveIndex((prev) => (prev - 1 + memories.length) % memories.length);
    }
  };

  // 添加新回忆
  const handleAddMemory = (memory: Omit<Memory, 'id'>) => {
    if (memories.length >= MAX_MEMORIES) {
      alert(`最多只能添加 ${MAX_MEMORIES} 张回忆卡片`);
      return;
    }
    const newMemory: Memory = {
      ...memory,
      id: Date.now()
    };
    setMemories([...memories, newMemory]);
    setShowForm(false);
    setActiveIndex(memories.length); // 切换到新添加的卡片
  };

  // 编辑回忆
  const handleEditMemory = (updatedMemory: Memory) => {
    setMemories(memories.map(m => m.id === updatedMemory.id ? updatedMemory : m));
    setEditingMemory(null);
    setShowForm(false);
  };

  // 删除回忆
  const handleDeleteMemory = (id: number) => {
    const newMemories = memories.filter(m => m.id !== id);
    setMemories(newMemories);
    if (activeIndex >= newMemories.length) {
      setActiveIndex(Math.max(0, newMemories.length - 1));
    }
  };

  // 导出数据
  const handleExport = () => {
    const dataStr = JSON.stringify(memories, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `friendship-memories-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 导入数据
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedMemories = JSON.parse(e.target?.result as string);
          if (Array.isArray(importedMemories)) {
            setMemories(importedMemories);
            setActiveIndex(0);
            alert('数据导入成功！');
          }
        } catch (error) {
          alert('导入失败，请检查文件格式');
        }
      };
      reader.readAsText(file);
    }
    event.target.value = '';
  };



  return (
    <div className="fixed inset-0 bg-[#080705] overflow-hidden select-none touch-none">
      {/* 动态背景 */}
      <div 
        className="absolute inset-0 scale-110 transition-all duration-1000"
        style={{
          backgroundImage: `url('${getCurrentBackgroundUrl()}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'brightness(0.35) saturate(0.6) contrast(1.1)'
        }}
      />
      <div className="absolute inset-0 ink-wash-overlay" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80" />

      {/* 顶部标题和工具栏 */}
      <nav className="absolute top-0 left-0 right-0 z-50 px-6 py-8 flex justify-between items-end">
        <div className="space-y-1">
          <motion.h2 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl font-serif font-bold tracking-widest text-white/90"
          >
            岁 月 <span className="text-white/40">·</span> 拾 遗
          </motion.h2>
          <p className="text-[10px] text-white/30 tracking-[0.4em] uppercase">Memories of Us</p>
        </div>
        
        {/* 工具按钮 - 收放式 */}
        <div className="flex items-center justify-end" style={{ minWidth: '120px' }}>
          {/* 工具按钮组 */}
          <AnimatePresence>
            {toolbarExpanded && (
              <motion.div
                initial={{ x: 10, opacity: 0, width: 0 }}
                animate={{ x: 0, opacity: 1, width: 'auto' }}
                exit={{ x: 10, opacity: 0, width: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="flex items-center gap-3 overflow-hidden"
              >
                {/* 背景更换按钮 */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowBackgroundSelector(!showBackgroundSelector)}
                  className={`p-2 rounded-full transition-colors flex-shrink-0 ${
                    showBackgroundSelector 
                      ? 'bg-white/20 text-white' 
                      : 'bg-white/5 text-white/50 hover:bg-white/10'
                  }`}
                  title="更换背景"
                >
                  <Image className="w-5 h-5" />
                </motion.button>
                
                {/* 设置按钮 */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowSettings(true)}
                  className="p-2 rounded-full bg-white/5 text-white/50 hover:bg-white/10 transition-colors flex-shrink-0"
                  title="设置"
                >
                  <Settings className="w-5 h-5" />
                </motion.button>
                
                {/* 添加按钮 */}
                <motion.button
                  whileHover={{ scale: memories.length >= MAX_MEMORIES ? 1 : 1.1 }}
                  whileTap={{ scale: memories.length >= MAX_MEMORIES ? 1 : 0.95 }}
                  onClick={() => {
                    if (memories.length >= MAX_MEMORIES) {
                      alert(`已达到最大限制 ${MAX_MEMORIES} 张卡片，请先删除一些回忆`);
                      return;
                    }
                    setEditingMemory(null);
                    setShowForm(true);
                  }}
                  className={`p-2 rounded-full transition-colors relative flex-shrink-0 ${
                    memories.length >= MAX_MEMORIES 
                      ? 'bg-white/5 text-white/30 cursor-not-allowed' 
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  title={memories.length >= MAX_MEMORIES ? `已达到上限 ${MAX_MEMORIES} 张` : '添加回忆'}
                >
                  <Plus className="w-5 h-5" />
                  {memories.length >= MAX_MEMORIES && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center">
                      {MAX_MEMORIES}
                    </span>
                  )}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* 展开/收起按钮 */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setToolbarExpanded(!toolbarExpanded)}
            className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors flex-shrink-0 ml-2"
            title={toolbarExpanded ? '收起工具' : '展开工具'}
          >
            <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${
              toolbarExpanded ? 'rotate-180' : ''
            }`} />
          </motion.button>
        </div>
      </nav>

      {/* 主交互区 */}
      <main className="relative h-full w-full flex items-center justify-center px-6">
        {memories.length > 0 ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIndex}
              style={{ y: dragY, rotate, scale, opacity, willChange: "transform, opacity" }}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 1.05 }}
              transition={{ 
                duration: 0.4,
                ease: [0.23, 1, 0.32, 1]
              }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.4}
              onDragEnd={handleDragEnd}
              className="relative w-full max-w-md aspect-[3/4] rounded-3xl overflow-hidden glass shadow-[0_0_50px_rgba(0,0,0,0.5)] cursor-grab active:cursor-grabbing"
            >
              {/* 图片 */}
              <div className="absolute inset-0 overflow-hidden">
                <motion.img
                  src={memories[activeIndex].url}
                  alt={memories[activeIndex].title}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.95 }}
                  transition={{ duration: 0.3 }}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&h=1200&fit=crop';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />
              </div>

              {/* 内容展示 */}
              <div className="absolute inset-0 p-8 flex flex-col justify-end gap-4 pointer-events-none">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-2"
                >
                  <div className="w-8 h-[1px] bg-white/40" />
                  <h3 className="text-3xl font-serif font-bold tracking-wider">{memories[activeIndex].title}</h3>
                </motion.div>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="text-sm leading-relaxed text-white/60 font-serif italic"
                >
                  {memories[activeIndex].description}
                </motion.p>

                {/* 操作按钮 */}
                <div className="pt-4 flex justify-between items-center pointer-events-auto">
                  <div className="flex gap-1.5">
                    {memories.map((_, idx) => (
                      <div 
                        key={idx}
                        className={`h-1 rounded-full transition-all duration-700 ${
                          idx === activeIndex ? "w-8 bg-white" : "w-2 bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingMemory(memories[activeIndex]);
                        setShowForm(true);
                      }}
                      className="p-2 rounded-full bg-white/10 text-white/70 hover:bg-white/20 transition-colors"
                      title="编辑"
                    >
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteMemory(memories[activeIndex].id);
                      }}
                      className="p-2 rounded-full bg-white/10 text-white/70 hover:bg-red-500/50 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="text-center text-white/50">
            <p className="text-lg mb-4">还没有回忆</p>
            <button
              onClick={() => setShowForm(true)}
              className="px-6 py-3 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
            >
              添加第一段回忆
            </button>
          </div>
        )}

        {/* 提示滑动 */}
        {memories.length > 0 && (
          <motion.div 
            animate={{ y: [0, -10, 0], opacity: [0.2, 0.5, 0.2] }}
            transition={{ repeat: Infinity, duration: 2.5 }}
            className="absolute bottom-12 flex flex-col items-center gap-2"
          >
            <ChevronUp className="w-4 h-4 text-white/40" />
            <span className="text-[10px] tracking-[0.4em] text-white/30">向上滑动开启下一段回忆</span>
          </motion.div>
        )}
      </main>

      {/* 添加/编辑表单弹窗 */}
      <AnimatePresence>
        {showForm && (
          <MemoryForm
            memory={editingMemory}
            onSubmit={editingMemory ? handleEditMemory : handleAddMemory}
            onClose={() => {
              setShowForm(false);
              setEditingMemory(null);
            }}
            existingMemories={memories}
          />
        )}
      </AnimatePresence>

      {/* 设置弹窗 */}
      <AnimatePresence>
        {showSettings && (
          <SettingsModal
            onExport={handleExport}
            onImport={handleImport}
            onClose={() => setShowSettings(false)}
          />
        )}
      </AnimatePresence>

      {/* 背景选择器弹窗 */}
      <AnimatePresence>
        {showBackgroundSelector && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowBackgroundSelector(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#0c0c0c] border border-white/10 rounded-2xl p-6 max-w-md w-full mx-4"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-serif text-white/90">选择背景</h3>
                <button
                  onClick={() => setShowBackgroundSelector(false)}
                  className="p-1 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/50" />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {PRESET_BACKGROUNDS.map((bg) => (
                  <motion.button
                    key={bg.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setCurrentBackground(bg.id);
                      setShowBackgroundSelector(false);
                    }}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      currentBackground === bg.id 
                        ? 'border-white/80' 
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div 
                      className="absolute inset-0"
                      style={{
                        backgroundImage: `url('${bg.url}')`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'brightness(0.6) saturate(0.8)'
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <span className="text-sm text-white/90 font-medium">{bg.name}</span>
                    </div>
                  </motion.button>
                ))}
                
                {/* 自定义背景上传按钮 */}
                <label className="relative aspect-square rounded-lg overflow-hidden border-2 border-dashed border-white/20 hover:border-white/40 transition-all cursor-pointer group">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomBackgroundUpload}
                    className="hidden"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/5 group-hover:bg-white/10 transition-colors">
                    <Upload className="w-6 h-6 text-white/50 mb-1" />
                    <span className="text-xs text-white/50">上传</span>
                  </div>
                  {currentBackground === 'custom' && customBackground && (
                    <div className="absolute inset-0 border-2 border-white/80 rounded-lg pointer-events-none" />
                  )}
                </label>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 装饰性元素 */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            animate={{
              x: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
              y: [Math.random() * 100 + "%", Math.random() * 100 + "%"],
              opacity: [0.1, 0.4, 0.1],
            }}
            transition={{
              duration: 20 + Math.random() * 20,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>
    </div>
  );
}

// 预设模板数据
const MEMORY_TEMPLATES = [
  {
    title: "初见·惊鸿",
    description: "那时的阳光正好，你笑起来的样子，比盛夏的微风还要温柔。有些遇见，注定是生命中最美的点缀。"
  },
  {
    title: "并肩·同行",
    description: "在繁华的街道，在寂静的深夜，我们聊过无数个关于未来的梦。谢谢你，陪我走过那些或明或暗的日子。"
  },
  {
    title: "共鸣·知音",
    description: "不需要太多的言语，一个眼神就能读懂彼此的坚持。这种默契，是时光赠予我们最好的礼物。"
  },
  {
    title: "岁序·常易",
    description: "无论世界如何变迁，希望我们依然能保持那份纯粹。愿往后的岁月，依然有你，有酒，有故事。"
  },
  {
    title: "拾光·剪影",
    description: "每一个平凡的日子，因为有了共同的回忆，而变得闪闪发光。"
  },
  {
    title: "流年·似水",
    description: "时光静好，与君语；细水流年，与君同。"
  },
  {
    title: "温暖·相伴",
    description: "在这个喧嚣的世界里，能有一个懂你的人相伴，是多么幸运的事。"
  },
  {
    title: "青春·印记",
    description: "那些年我们一起追过的梦，一起走过的路，都是青春最美好的印记。"
  }
];

// 自动生成回忆内容
function generateMemoryContent(existingMemories: Memory[]) {
  // 过滤掉已经使用的模板
  const usedTitles = new Set(existingMemories.map(m => m.title));
  const availableTemplates = MEMORY_TEMPLATES.filter(t => !usedTitles.has(t.title));
  
  // 如果有未使用的模板，随机选择一个
  if (availableTemplates.length > 0) {
    const randomIndex = Math.floor(Math.random() * availableTemplates.length);
    return availableTemplates[randomIndex];
  }
  
  // 如果所有模板都用过了，随机返回一个
  const randomIndex = Math.floor(Math.random() * MEMORY_TEMPLATES.length);
  return MEMORY_TEMPLATES[randomIndex];
}

// 回忆表单组件
interface MemoryFormProps {
  memory: Memory | null;
  onSubmit: (memory: Memory | Omit<Memory, 'id'>) => void;
  onClose: () => void;
  existingMemories: Memory[];
}

function MemoryForm({ memory, onSubmit, onClose, existingMemories }: MemoryFormProps) {
  const [formData, setFormData] = useState({
    title: memory?.title || '',
    description: memory?.description || '',
    url: memory?.url || ''
  });
  const [showTemplates, setShowTemplates] = useState(!memory); // 新建时默认显示模板

  // 自动生成内容（仅用于新建）
  const handleAutoGenerate = () => {
    const generated = generateMemoryContent(existingMemories);
    setFormData({
      ...formData,
      title: generated.title,
      description: generated.description
    });
  };

  // 选择模板
  const handleSelectTemplate = (template: typeof MEMORY_TEMPLATES[0]) => {
    setFormData({
      ...formData,
      title: template.title,
      description: template.description
    });
    setShowTemplates(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('请填写标题和描述');
      return;
    }
    
    // 如果没有提供图片URL，使用默认图片
    const submitData = {
      ...formData,
      url: formData.url.trim() || 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=800&h=1200&fit=crop'
    };
    
    if (memory) {
      onSubmit({ ...submitData, id: memory.id });
    } else {
      onSubmit(submitData);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-[#0c0c0c] border border-white/10 rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-serif font-bold text-white">
            {memory ? '编辑回忆' : '添加回忆'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 新建时显示自动生成和模板选择 */}
        {!memory && (
          <div className="mb-6 space-y-3">
            {/* 自动生成按钮 */}
            <button
              type="button"
              onClick={handleAutoGenerate}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              自动生成内容
            </button>

            {/* 模板选择切换 */}
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors"
            >
              <MessageSquareHeart className="w-4 h-4" />
              {showTemplates ? '隐藏模板' : '选择模板'}
            </button>

            {/* 模板列表 */}
            <AnimatePresence>
              {showTemplates && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="max-h-48 overflow-y-auto space-y-2 pt-2">
                    {MEMORY_TEMPLATES.map((template, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSelectTemplate(template)}
                        className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <p className="text-white font-medium text-sm">{template.title}</p>
                        <p className="text-white/50 text-xs truncate">{template.description}</p>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-white/60 mb-2">
              标题 {memory && <span className="text-white/30">（可修改）</span>}
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="例如：初见·惊鸿"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">
              描述 {memory && <span className="text-white/30">（可修改）</span>}
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="写下这段回忆的故事..."
              rows={4}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors resize-none"
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">
              图片URL <span className="text-white/30">（可选）</span>
            </label>
            <input
              type="text"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />
            
            {/* 本地上传按钮 */}
            <label className="flex items-center gap-2 mt-3 px-4 py-2 rounded-lg border border-dashed border-white/20 hover:border-white/40 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      const dataUrl = event.target?.result as string;
                      setFormData({ ...formData, url: dataUrl });
                    };
                    reader.readAsDataURL(file);
                  }
                  e.target.value = '';
                }}
                className="hidden"
              />
              <Upload className="w-4 h-4 text-white/50 group-hover:text-white/70" />
              <span className="text-sm text-white/50 group-hover:text-white/70">上传本地图片</span>
            </label>
            
            <p className="text-xs text-white/30 mt-2">
              支持网络图片链接或本地上传，留空将使用默认图片
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 rounded-xl bg-white/20 text-white hover:bg-white/30 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {memory ? '保存' : '添加'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// 设置弹窗组件
interface SettingsModalProps {
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClose: () => void;
}

function SettingsModal({ onExport, onImport, onClose }: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm bg-[#0c0c0c] border border-white/10 rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-serif font-bold text-white">设置</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* 导出数据 */}
          <button
            onClick={() => {
              onExport();
              onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left"
          >
            <div className="p-2 rounded-lg bg-white/10">
              <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-medium">导出数据</p>
              <p className="text-sm text-white/40">将所有回忆保存为JSON文件</p>
            </div>
          </button>

          {/* 导入数据 */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-left"
          >
            <div className="p-2 rounded-lg bg-white/10">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white font-medium">导入数据</p>
              <p className="text-sm text-white/40">从JSON文件恢复回忆</p>
            </div>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={(e) => {
              onImport(e);
              onClose();
            }}
            className="hidden"
          />
        </div>

        <p className="text-xs text-white/30 mt-6 text-center">
          数据存储在浏览器本地，清除浏览器数据将丢失
        </p>
      </motion.div>
    </motion.div>
  );
}
