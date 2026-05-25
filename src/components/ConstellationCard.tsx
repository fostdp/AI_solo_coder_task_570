import { ConstellationListItem } from '../types';

interface ConstellationCardProps {
  constellation: ConstellationListItem;
  onClick: () => void;
}

const ConstellationCard = ({ constellation, onClick }: ConstellationCardProps) => {
  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-900/50 to-purple-900/50 p-6 backdrop-blur-sm transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20 border border-white/10"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      
      <div className="relative z-10">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-purple-500 shadow-lg shadow-purple-500/30">
          <span className="text-2xl font-bold text-white">
            {constellation.nameCn.charAt(0)}
          </span>
        </div>
        
        <h3 className="mb-2 text-xl font-bold text-white">
          {constellation.nameCn}
        </h3>
        <p className="text-sm text-gray-300 mb-2">
          {constellation.name}
        </p>
        <p className="text-xs text-gray-400 line-clamp-2">
          {constellation.description}
        </p>
        
        <div className="mt-4 flex items-center text-cyan-300 text-sm font-medium opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span>开始冥想</span>
          <svg className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
      
      <div className="absolute -bottom-2 -right-2 h-20 w-20 rounded-full bg-gradient-to-br from-cyan-400/20 to-purple-500/20 blur-xl" />
    </div>
  );
};

export default ConstellationCard;
