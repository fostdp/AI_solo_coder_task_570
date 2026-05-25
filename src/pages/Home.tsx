import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConstellationCard from '../components/ConstellationCard';
import { ConstellationListItem } from '../types';
import { fetchConstellations } from '../services/api';

const Home = () => {
  const [constellations, setConstellations] = useState<ConstellationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadConstellations = async () => {
      try {
        const data = await fetchConstellations();
        setConstellations(data);
      } catch (error) {
        console.error('Failed to load constellations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadConstellations();
  }, []);

  const handleSelectConstellation = (id: string) => {
    navigate(`/breath/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-4xl mb-4">✨</div>
          <p className="text-white text-xl">正在加载星空...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {[...Array(100)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: Math.random() * 0.8 + 0.2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        <header className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 mb-4">
            星空呼吸
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            选择你的星座，在浩瀚星空下开始冥想之旅
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {constellations.map((constellation) => (
            <ConstellationCard
              key={constellation.id}
              constellation={constellation}
              onClick={() => handleSelectConstellation(constellation.id)}
            />
          ))}
        </div>

        <footer className="mt-16 text-center text-gray-500 text-sm">
          <p>吸气4秒 · 屏气2秒 · 呼气6秒</p>
          <p className="mt-2">跟随星光的节奏，找到内心的平静</p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
