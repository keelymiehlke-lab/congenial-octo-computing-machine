import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Layers, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CANON_DATA = {
  protestant: {
    name: 'Protestant', icon: '📖', detail: 'Based on the Hebrew Masoretic Text and the 27-book New Testament. Reformers returned to the Palestinian canon recognized by rabbinic Judaism.',
    otCount: 39, ntCount: 27, totalCount: 66, color: '#2E86C1',
    extraBooks: [],
  },
  catholic: {
    name: 'Catholic', icon: '✝️', detail: 'Includes Deuterocanonical books from the Greek Septuagint. Affirmed at the Council of Trent (1546).',
    otCount: 46, ntCount: 27, totalCount: 73, color: '#F1C40F',
    extraBooks: ['Tobit','Judith','Wisdom','Sirach','Baruch','1 Maccabees','2 Maccabees','Additions to Esther','Additions to Daniel'],
  },
  orthodox: {
    name: 'Orthodox', icon: '☦️', detail: 'Includes all Deuterocanonical books plus additional texts preserved in the Greek tradition.',
    otCount: 49, ntCount: 27, totalCount: 76, color: '#E74C3C',
    extraBooks: ['Tobit','Judith','Wisdom','Sirach','Baruch','1 Maccabees','2 Maccabees','1 Esdras','Prayer of Manasseh','Psalm 151','3 Maccabees','2 Esdras','4 Maccabees'],
  },
  ethiopian: {
    name: 'Ethiopian Orthodox', icon: '🪔', detail: 'The largest biblical canon. Preserved in Ge\'ez, includes Enoch, Jubilees, and unique Ethiopian texts.',
    otCount: 46, ntCount: 35, totalCount: 81, color: '#9B59B6',
    extraBooks: ['Tobit','Judith','Wisdom','Sirach','Baruch','1 Maccabees','2 Maccabees','Enoch','Jubilees','1 Meqabyan','2 Meqabyan','3 Meqabyan','Clement','Covenant'],
  },
};

const COMPARISON_BOOKS = [
  { name: 'Tobit', p: false, c: true, o: true, e: true, era: '3rd-2nd cent. BC' },
  { name: 'Judith', p: false, c: true, o: true, e: true, era: '2nd cent. BC' },
  { name: 'Wisdom of Solomon', p: false, c: true, o: true, e: true, era: '1st cent. BC' },
  { name: 'Sirach (Ecclesiasticus)', p: false, c: true, o: true, e: true, era: '2nd cent. BC' },
  { name: 'Baruch', p: false, c: true, o: true, e: true, era: '2nd-1st cent. BC' },
  { name: '1 Maccabees', p: false, c: true, o: true, e: false, era: '2nd cent. BC' },
  { name: '2 Maccabees', p: false, c: true, o: true, e: false, era: '2nd cent. BC' },
  { name: 'Additions to Esther', p: false, c: true, o: true, e: true, era: '2nd cent. BC' },
  { name: 'Additions to Daniel', p: false, c: true, o: true, e: true, era: '2nd cent. BC' },
  { name: '1 Esdras (3 Ezra)', p: false, c: false, o: true, e: true, era: '2nd cent. BC' },
  { name: 'Prayer of Manasseh', p: false, c: false, o: true, e: true, era: '2nd-1st cent. BC' },
  { name: 'Psalm 151', p: false, c: false, o: true, e: true, era: '2nd cent. BC' },
  { name: '3 Maccabees', p: false, c: false, o: true, e: false, era: '1st cent. BC' },
  { name: '2 Esdras (4 Ezra)', p: false, c: false, o: true, e: true, era: '1st cent. AD' },
  { name: '4 Maccabees', p: false, c: false, o: true, e: false, era: '1st cent. AD' },
  { name: 'Enoch', p: false, c: false, o: false, e: true, era: '3rd-1st cent. BC' },
  { name: 'Jubilees', p: false, c: false, o: false, e: true, era: '2nd cent. BC' },
];

const TraditionsCanons = ({ profile }) => {
  const navigate = useNavigate();
  const [expandedTradition, setExpandedTradition] = useState(null);

  return (
    <div className="min-h-screen bg-parchment dark:bg-midnight text-charcoal dark:text-soft-white">
      <header className="px-6 py-5 border-b border-taupe/20 dark:border-soft-white/10 flex items-center justify-between sticky top-0 bg-parchment/90 dark:bg-midnight/90 backdrop-blur-md z-30">
        <button onClick={() => navigate('/traditions')} className="flex items-center gap-2 text-taupe hover:text-gold transition-colors font-bold uppercase tracking-widest text-xs">
          <ChevronLeft size={18} /> Traditions
        </button>
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl font-bold tracking-tight">Biblical Canons</h1>
          <span className="text-[10px] uppercase tracking-[0.2em] text-gold font-bold">Side-by-Side Comparison</span>
        </div>
        <div className="w-20" />
      </header>

      <main className="max-w-5xl mx-auto p-6 md:p-10 pb-32 space-y-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="w-14 h-14 rounded-full bg-gold/10 border-2 border-gold/30 flex items-center justify-center mx-auto mb-4">
            <Layers size={24} className="text-gold" />
          </div>
          <h2 className="font-serif text-2xl font-bold mb-2">How Many Books?</h2>
          <p className="text-sm opacity-60">
            The answer depends on which Christian tradition you ask. Below is a side-by-side comparison of the four major canons, showing which books are included by each tradition.
          </p>
        </div>

        {/* Tradition cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Object.entries(CANON_DATA).map(([key, data]) => (
            <button
              key={key}
              onClick={() => setExpandedTradition(expandedTradition === key ? null : key)}
              className={`p-4 rounded-2xl border transition-all text-center ${
                expandedTradition === key
                  ? 'bg-gold/5 dark:bg-gold/10 border-gold/30'
                  : 'bg-white/60 dark:bg-white/5 border-taupe/10 hover:border-gold/20'
              }`}
            >
              <span className="text-2xl block mb-2">{data.icon}</span>
              <p className="text-[11px] font-bold">{data.name}</p>
              <p className="text-2xl font-bold mt-1" style={{ color: data.color }}>{data.totalCount}</p>
              <p className="text-[8px] opacity-40">books</p>
            </button>
          ))}
        </div>

        {/* Expanded detail */}
        <AnimatePresence>
          {expandedTradition && CANON_DATA[expandedTradition] && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="p-5 rounded-2xl bg-white/60 dark:bg-white/5 border border-taupe/10 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{CANON_DATA[expandedTradition].icon}</span>
                  <div>
                    <h3 className="font-serif text-base font-bold">{CANON_DATA[expandedTradition].name}</h3>
                    <p className="text-[10px] opacity-60">{CANON_DATA[expandedTradition].detail}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-2.5 rounded-lg bg-white/40 dark:bg-black/10 text-center">
                    <p className="text-[8px] uppercase opacity-40">Old Testament</p>
                    <p className="text-xl font-bold">{CANON_DATA[expandedTradition].otCount}</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/40 dark:bg-black/10 text-center">
                    <p className="text-[8px] uppercase opacity-40">New Testament</p>
                    <p className="text-xl font-bold">{CANON_DATA[expandedTradition].ntCount}</p>
                  </div>
                </div>
                {CANON_DATA[expandedTradition].extraBooks.length > 0 && (
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-gold mb-2">Distinctive Books</p>
                    <div className="flex flex-wrap gap-1.5">
                      {CANON_DATA[expandedTradition].extraBooks.map(b => (
                        <span key={b} className="px-2 py-0.5 bg-gold/5 text-[9px] rounded-lg border border-gold/20">{b}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Comparison table */}
        <div className="rounded-2xl border border-taupe/10 bg-white/60 dark:bg-white/5 overflow-hidden">
          <div className="p-4 border-b border-taupe/10">
            <h3 className="font-serif text-sm font-bold">Deuterocanonical & Extra Books</h3>
            <p className="text-[9px] opacity-50 mt-0.5">Books beyond the 66-book Protestant canon</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="border-b border-taupe/10 bg-taupe/5">
                  <th className="text-left p-3 font-bold opacity-50">Book</th>
                  <th className="text-center p-3 font-bold opacity-30">Era</th>
                  <th className="text-center p-3 font-bold" style={{color: CANON_DATA.protestant.color}}>Prot.</th>
                  <th className="text-center p-3 font-bold" style={{color: CANON_DATA.catholic.color}}>Cath.</th>
                  <th className="text-center p-3 font-bold" style={{color: CANON_DATA.orthodox.color}}>Orth.</th>
                  <th className="text-center p-3 font-bold" style={{color: CANON_DATA.ethiopian.color}}>Eth.</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_BOOKS.map(book => (
                  <tr key={book.name} className="border-b border-taupe/5 hover:bg-gold/[0.02]">
                    <td className="p-3 font-bold">{book.name}</td>
                    <td className="p-3 text-center opacity-40 text-[8px]">{book.era}</td>
                    {[book.p, book.c, book.o, book.e].map((inc, i) => (
                      <td key={i} className={`p-3 text-center ${inc ? 'text-green-500' : 'text-taupe/30'}`}>
                        {inc ? '✓' : '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary */}
        <div className="p-5 rounded-2xl bg-gold/5 border border-gold/20 text-center">
          <p className="text-sm leading-relaxed opacity-70">
            <strong className="text-gold">Why the differences?</strong> The earliest Christians read Scripture in Greek (the Septuagint), which included books not found in the Hebrew canon. When the Reformation returned to the Hebrew text, these books were designated as Apocrypha — useful for reading but not for doctrine. The Catholic and Orthodox churches, however, affirmed these books as fully inspired. Today, these differences reflect the rich diversity of Christian tradition.
          </p>
        </div>
      </main>
    </div>
  );
};

export default TraditionsCanons;