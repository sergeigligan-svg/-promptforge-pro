'use client';

import { useState } from 'react';
import { Sparkles, Copy, Check, History, Zap, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TEMPLATES = [
  { id: 'blog', name: 'Блог-пост', icon: '📝', prompt: 'Напиши SEO-оптимизированный блог-пост на тему: ' },
  { id: 'email', name: 'Email', icon: '📧', prompt: 'Напиши продающее email-письмо: ' },
  { id: 'code', name: 'Код', icon: '💻', prompt: 'Напиши код на JavaScript для: ' },
  { id: 'image', name: 'Midjourney', icon: '🎨', prompt: 'Создай промпт для Midjourney: ' },
  { id: 'analysis', name: 'Анализ', icon: '📊', prompt: 'Проанализируй данные: ' },
  { id: 'translate', name: 'Перевод', icon: '🌍', prompt: 'Переведи текст: ' },
];

const TONES = ['Профессиональный', 'Дружелюбный', 'Технический', 'Креативный', 'Формальный'];
const LANGUAGES = ['Русский', 'English', 'Deutsch', 'Français', 'Español', '中文', '日本語'];

export default function PromptForge() {
  const [task, setTask] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [tone, setTone] = useState('Профессиональный');
  const [language, setLanguage] = useState('Русский');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<{task: string, result: string, date: string}[]>([]);

  const generatePrompt = async () => {
    if (!task.trim()) return;
    setLoading(true);

    const systemPrompt = `Ты — профессиональный Prompt Engineer. 
Создавай детальные, структурированные промпты для нейросетей.
Тон: ${tone}. Язык ответа: ${language}.
Используй best practices: чёткие инструкции, контекст, примеры, ограничения.`;

    const userPrompt = selectedTemplate 
      ? TEMPLATES.find(t => t.id === selectedTemplate)?.prompt + task 
      : task;

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'llama-3.1-70b-versatile',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.7,
          max_tokens: 2048,
        }),
      });

      const data = await response.json();
      const generatedText = data.choices[0].message.content;

      setResult(generatedText);
      setHistory(prev => [{ task, result: generatedText, date: new Date().toLocaleString() }, ...prev].slice(0, 10));
    } catch (error) {
      setResult('❌ Ошибка генерации. Проверьте API ключ.');
    }

    setLoading(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white">
      <header className="border-b border-white/10 bg-black/20 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-purple-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              PromptForge Pro
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span>Бесплатно • Безлимитно</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Быстрые шаблоны
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTemplate(selectedTemplate === t.id ? '' : t.id)}
                  className={`p-3 rounded-xl border transition-all text-center ${
                    selectedTemplate === t.id 
                      ? 'bg-purple-600/30 border-purple-500' 
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="text-2xl mb-1">{t.icon}</div>
                  <div className="text-xs">{t.name}</div>
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
          >
            <div className="flex gap-4 mb-4">
              <select 
                value={tone} 
                onChange={e => setTone(e.target.value)}
                className="bg-black/30 rounded-lg px-4 py-2 border border-white/10 text-sm"
              >
                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select 
                value={language} 
                onChange={e => setLanguage(e.target.value)}
                className="bg-black/30 rounded-lg px-4 py-2 border border-white/10 text-sm"
              >
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <textarea
              value={task}
              onChange={e => setTask(e.target.value)}
              placeholder="Опишите задачу для нейросети..."
              className="w-full h-32 bg-black/30 rounded-xl p-4 border border-white/10 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all resize-none text-white placeholder-gray-500"
            />

            <button
              onClick={generatePrompt}
              disabled={loading || !task.trim()}
              className="mt-4 w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold text-lg hover:from-purple-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full"
                />
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Сгенерировать промпт
                </>
              )}
            </button>
          </motion.div>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-purple-300">✨ Результат</h3>
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg hover:bg-white/20 transition-all text-sm"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Скопировано!' : 'Копировать'}
                  </button>
                </div>
                <pre className="whitespace-pre-wrap text-gray-300 font-mono text-sm leading-relaxed bg-black/20 p-4 rounded-xl">
                  {result}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 sticky top-24"
          >
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-purple-400" />
              История ({history.length})
            </h2>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {history.length === 0 && (
                <p className="text-gray-500 text-sm text-center py-8">История пуста</p>
              )}
              {history.map((item, i) => (
                <div key={i} className="p-3 bg-black/20 rounded-lg border border-white/5 hover:border-white/20 transition-all cursor-pointer" onClick={() => setResult(item.result)}>
                  <p className="text-sm text-gray-300 truncate">{item.task}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.date}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
