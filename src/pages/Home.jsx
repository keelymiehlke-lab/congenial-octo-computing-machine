import React from 'react';
import { 
  Book, 
  History, 
  Map as MapIcon, 
  Bookmark, 
  Search, 
  User, 
  Moon, 
  Sun,
  ChevronRight,
  TrendingUp,
  Sparkles,
  LogOut,
  GraduationCap,
  Film,
  BookOpen
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = ({ profile, toggleTheme, isDarkMode }) => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('canon_context_profile');
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <nav className="h-20 px-6 md:px-12 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/80 dark:bg-midnight/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gold rounded-xl flex items-center justify-center shadow-lg shadow-gold/20">
            <Book className="text-white" size={24} />
          </div>
          <div>
            <span className="font-serif text-2xl font-bold tracking-tight block leading-none">The Living Scroll</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Unfold the Story</span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest opacity-70">
          <button onClick={() => navigate('/reader')} className="hover:text-gold transition-colors">Reader</button>
          <button onClick={() => navigate('/storytime')} className="hover:text-gold transition-colors uppercase">Story Time</button>
          <button onClick={() => navigate('/cinema')} className="hover:text-gold transition-colors uppercase">Cinema</button>
          <button onClick={() => navigate('/studies')} className="hover:text-gold transition-colors uppercase">Studies</button>
          <button onClick={() => navigate('/devotional')} className="hover:text-gold transition-colors uppercase">Devotional</button>
          <a href="#" className="hover:text-gold transition-colors">Library</a>
<button onClick={() => navigate('/biblical-world')} className="hover:text-gold transition-colors uppercase">Biblical World</button>
          <button onClick={() => navigate('/traditions')} className="hover:text-gold transition-colors uppercase">Traditions</button>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={toggleTheme} className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="p-2 hover:bg-taupe/10 rounded-full transition-colors">
            <Search size={20} />
          </button>
          <div className="w-10 h-10 rounded-full bg-taupe/20 dark:bg-soft-white/10 flex items-center justify-center border border-taupe/30">
            <User size={20} />
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 md:p-12 space-y-12">
        {/* Welcome Section */}
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 text-gold text-xs font-bold uppercase tracking-widest">
            <Sparkles size={14} />
            Welcome back
          </div>
          <h1 className="font-serif text-4xl md:text-6xl font-bold max-w-2xl leading-[1.1]">
            Greetings, {profile.denomination === 'Catholic' || profile.denomination === 'Orthodox' ? 'Child of God' : 'Faithful Reader'}.
          </h1>
          <p className="text-xl opacity-60 max-w-xl font-serif italic text-gold">
            The Living Scroll: Unfold the Story of God’s Word
          </p>
          <p className="text-lg opacity-60 max-w-xl">
            Pick up where you left off in your {profile.goals?.toLowerCase() || 'spiritual'} journey.
          </p>
        </header>

        {/* Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            onClick={() => navigate('/reader')}
            className="md:col-span-2 group relative overflow-hidden rounded-3xl bg-charcoal dark:bg-deep-navy p-8 text-white cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            <div className="relative z-10 h-full flex flex-col justify-between space-y-12">
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 rounded-md bg-gold/20 text-gold text-[10px] font-bold uppercase tracking-widest border border-gold/30">
                  Daily Scripture
                </span>
                <h2 className="font-serif text-3xl md:text-4xl font-bold max-w-md">
                  "In the beginning God created the heaven and the earth."
                </h2>
                <p className="text-gold font-serif text-xl">— Genesis 1:1</p>
              </div>
              <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs group-hover:gap-4 transition-all">
                Continue Reading <ChevronRight size={16} />
              </div>
            </div>
            {/* Abstract Decorative Element */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-gold/20 transition-colors" />
          </div>

          {/* Daily Devotional Card */}
          <div 
            onClick={() => navigate('/devotional')}
            className="rounded-3xl bg-gold/10 border-2 border-gold/30 p-8 flex flex-col justify-between hover:bg-gold/20 transition-all cursor-pointer group shadow-lg shadow-gold/5"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-gold flex items-center justify-center text-white shadow-lg shadow-gold/20 group-hover:scale-110 transition-transform">
                <Sparkles size={24} />
              </div>
              <h3 className="font-serif text-2xl font-bold">Daily Devotional</h3>
              <p className="text-sm opacity-70 leading-relaxed">
                "God's light doesn't just show us the path; it becomes the life that sustains us..."
              </p>
            </div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-[10px] text-gold group-hover:gap-3 transition-all">
              Unroll the Scroll of Grace <ChevronRight size={14} />
            </div>
          </div>
        </div>

        {/* Studies Quick Entry */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            onClick={() => navigate('/studies')}
            className="md:col-span-2 rounded-3xl bg-midnight dark:bg-deep-navy border-2 border-gold/20 p-8 text-white cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 rounded-md bg-gold/20 text-gold text-[10px] font-bold uppercase tracking-widest border border-gold/30">
                Deepen Your Faith
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-bold max-w-md">
                Topical Studies
              </h2>
              <p className="opacity-70 text-sm leading-relaxed max-w-lg">
                Explore Scripture through guided studies on identity, relationships, faith, and life's hardest questions.
              </p>
            </div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs text-gold mt-6 group-hover:gap-4 transition-all">
              Browse Studies <ChevronRight size={16} />
            </div>
          </div>

          <div onClick={() => navigate('/studies')}>
            <SectionCard 
              icon={<GraduationCap size={20} />} 
              title="Browse Topics" 
              desc="6 categories · 6 studies"
            />
          </div>
        </div>

        {/* Section Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-taupe/20 dark:border-soft-white/10 p-6 flex flex-col justify-between hover:border-gold/50 transition-colors cursor-pointer group bg-parchment dark:bg-deep-navy/50">
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div className="w-10 h-10 rounded-xl bg-taupe/5 dark:bg-soft-white/5 flex items-center justify-center group-hover:text-gold transition-colors">
                  <Bookmark size={20} />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-gold">12% Complete</span>
              </div>
              <h4 className="font-serif text-lg font-bold">Your Progress</h4>
              <div className="h-1.5 w-full bg-taupe/20 dark:bg-soft-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gold w-[12%]" />
              </div>
            </div>
          </div>
          <div onClick={() => navigate('/library')}>
            <SectionCard 
              icon={<Book size={20} />} 
              title="Extended Library" 
              desc="Apocrypha & Gnostic texts"
            />
          </div>
          <div onClick={() => navigate('/biblical-world')}>
            <SectionCard 
              icon={<History size={20} />} 
              title="Historical Context" 
              desc="Archaeological findings"
            />
          </div>
          <div onClick={() => navigate('/biblical-world')}>
            <SectionCard 
              icon={<MapIcon size={20} />} 
              title="Interactive Map" 
              desc="Ancient Near East explorer"
            />
          </div>
          <div onClick={() => navigate('/storytime')}>
            <SectionCard 
              icon={<BookOpen size={20} />} 
              title="Story Time" 
              desc="Illustrated book reading"
            />
          </div>
          <div onClick={() => navigate('/traditions')}>
            <SectionCard 
              icon={<BookOpen size={20} />} 
              title="Traditions" 
              desc="Canon comparison & historical texts"
            />
          </div>
          <div onClick={() => navigate('/stories')}>
            <SectionCard 
              icon={<Sparkles size={20} />} 
              title="Visual Stories" 
              desc="Swipeable vertical media"
            />
          </div>
          <div onClick={() => navigate('/storybook')}>
            <SectionCard 
              icon={<Book size={20} />} 
              title="The Storybook" 
              desc="Immersive narrative prose"
            />
          </div>
        </section>

        {/* Cinema Entry */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div 
            onClick={() => navigate('/cinema')}
            className="md:col-span-2 rounded-3xl bg-deep-navy dark:bg-charcoal border-2 border-gold/20 p-8 text-white cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            <div className="space-y-4">
              <span className="inline-block px-3 py-1 rounded-md bg-gold/20 text-gold text-[10px] font-bold uppercase tracking-widest border border-gold/30">
                New
              </span>
              <h2 className="font-serif text-2xl md:text-3xl font-bold max-w-md">
                Living Scroll Cinema
              </h2>
              <p className="opacity-70 text-sm leading-relaxed max-w-lg">
                Experience 17 biblical episodes from Creation to Paul's missionary journeys — with connected Scripture, historical context, maps, and reflection.
              </p>
            </div>
            <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs text-gold mt-6 group-hover:gap-4 transition-all">
              Browse Episodes <ChevronRight size={16} />
            </div>
          </div>

          <div onClick={() => navigate('/cinema')}>
            <SectionCard 
              icon={<Film size={20} />} 
              title="Browse Cinema" 
              desc="17 OT & NT episodes"
            />
          </div>
        </div>

        {/* Profile Footer */}
        <div className="pt-12 border-t border-taupe/20 dark:border-soft-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center text-white font-bold text-xl">
              {profile.denomination[0].toUpperCase()}
            </div>
            <div>
              <p className="font-bold">{profile.denomination} Student</p>
              <p className="text-sm opacity-50">Reading Level: {profile.level}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex items-center gap-2 text-sm text-red-500 font-bold uppercase tracking-widest hover:text-red-600 transition-colors"
          >
            <LogOut size={16} />
            Logout & Reset
          </button>
        </div>
      </main>
    </div>
  );
};

const SectionCard = ({ icon, title, desc }) => (
  <div className="p-6 rounded-2xl border border-taupe/20 dark:border-soft-white/10 hover:shadow-xl hover:shadow-gold/5 hover:-translate-y-1 transition-all cursor-pointer group bg-parchment dark:bg-deep-navy/50">
    <div className="w-10 h-10 rounded-xl bg-taupe/5 dark:bg-soft-white/5 flex items-center justify-center mb-4 group-hover:text-gold transition-colors">
      {icon}
    </div>
    <h4 className="font-serif text-lg font-bold mb-1">{title}</h4>
    <p className="text-sm opacity-60">{desc}</p>
  </div>
);

export default Home;
