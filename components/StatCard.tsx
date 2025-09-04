
import React from 'react';
import Icon from './Icon';

interface StatCardProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  value: string | number;
  className?: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, className }) => {
  return (
    <div className={`bg-white p-5 rounded-lg shadow-md flex items-center space-x-4 ${className}`}>
      <div className="bg-sky-100 text-sky-600 p-3 rounded-full">
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
