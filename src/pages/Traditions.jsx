import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, BookOpen, ScrollText, Layers, Library, ArrowRight } from 'lucide-react';

const Traditions = ({ profile }) => {
  const navigate = useNavigate();

  const categories = [
    { id: 'canons', title: 'Biblical Canons', icon: Layers, desc: 'Compare how Protestant (66), Catholic (73), Orthodox, and Ethiopian traditions define their biblical canon. See which books each tradition includes.', path: '/traditions/canons', color: 'from-amber-500 to-gold' },
    { id: 'historical', title: 'Historical Library', icon: Library, desc: 'Explore writings from the biblical world: Second Temple Jewish literature, Early Church writings, and ancient Christian texts that illuminate Scripture.', path: '/traditions/historical', color: 'from-emerald-500 to-teal-400' },
    { id: 'judaism', title: 'Judaism', icon: ScrollText, desc: 'The Tanakh (Torah, Nevi\'im, Ketuvim), Second Temple period, festivals, and the Jewish roots of Christianity. Understand the world Jesus was born into.', path: null, color: 'from-blue-500 to-indigo-400' },
    { id: 'christianity', title: 'Christianity', icon: BookOpen, desc: 'From the early church and ecumenical councils to the Reformation and global spread. How the Christian canon took shape across centuries.', path: null, color: 'from-rose-500 to-pink-400' },
  ];

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight text-charcoal dark:text-soft-white">
      <header className="px-6 py-5 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-md z-30">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-taupe hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs">
          <ChevronLeft size={18} /> Back
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl font-bold tracking-tight">Traditions</h1>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Biblical Heritage</span>
        </div>
        <div className="w-20" />
      </header>

      <main className="max-w-4xl mx-auto p-6 md:p-10 pb-32">
        <div className="text-center mb-10">
          <h2 className="font-serif text-2xl md:text-3xl font-bold mb-3">Explore the Roots of Scripture</h2>
          <p className="text-sm opacity-60 max-w-2xl mx-auto">
            The Bible didn't fall from the sky as a single book. It was written over 1,500 years, across three continents, in three languages. Different Christian traditions recognize different collections of books as inspired Scripture. Understanding these traditions helps us read the Bible with depth and humility.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {categories.map(cat => {
            const Icon = cat.icon;
            const isClickable = !!cat.path;
            return (
              <button
                key={cat.id}
                onClick={() => cat.path ? navigate(cat.path) : null}
                disabled={!isClickable}
                className={`group text-left p-6 rounded-2xl border border-taupe/10 bg-white/60 dark:bg-white/5 hover:border-gold/30 hover:shadow-lg transition-all ${isClickable ? 'cursor-pointer' : 'cursor-default opacity-80'}`}
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center mb-4`}>
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="font-serif text-lg font-bold mb-2 flex items-center gap-2">
                  {cat.title}
                  {!isClickable && <span className="text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400">Coming Soon</span>}
                </h3>
                <p className="text-sm opacity-60 leading-relaxed mb-3">{cat.desc}</p>
                {isClickable && (
                  <span className="flex items-center gap-1 text-xs font-bold text-gold opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ArrowRight size={12} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
          {[
            { label: 'Protestant', value: '66 books', sub: '39 OT + 27 NT' },
            { label: 'Catholic', value: '73 books', sub: '46 OT + 27 NT' },
            { label: 'Orthodox', value: '76+ books', sub: '49 OT + 27 NT' },
            { label: 'Ethiopian', value: '81 books', sub: '46 OT + 35 NT' },
          ].map(stat => (
            <div key={stat.label} className="p-3 rounded-xl bg-gold/5 border border-gold/10 text-center">
              <p className="text-[9px] uppercase tracking-widest font-bold opacity-50">{stat.label}</p>
              <p className="text-lg font-bold mt-0.5">{stat.value}</p>
              <p className="text-[8px] opacity-40 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Traditions;