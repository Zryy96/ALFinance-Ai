import React from 'react';
import { Briefcase, Coffee, ShoppingCart, Car, Zap, Home, Tag, Activity, Book, Heart, Utensils, Music, Monitor, Smartphone, Video } from 'lucide-react';

export const IconMap: Record<string, React.FC<any>> = {
  Briefcase, Coffee, ShoppingCart, Car, Zap, Home, Tag, 
  Activity, Book, Heart, Utensils, Music, Monitor, Smartphone, Video
};

export const COLOR_OPTIONS = [
  'bg-emerald-100 text-emerald-600',
  'bg-amber-100 text-amber-600',
  'bg-indigo-100 text-indigo-600',
  'bg-blue-100 text-blue-600',
  'bg-rose-100 text-rose-600',
  'bg-cyan-100 text-cyan-600',
  'bg-purple-100 text-purple-600',
  'bg-orange-100 text-orange-600',
  'bg-pink-100 text-pink-600',
  'bg-teal-100 text-teal-600',
];
