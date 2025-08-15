import React from 'react';
import { Navbar } from '@/components';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
}

export default function AppLayout({ 
  children, 
  title, 
  subtitle, 
  showBackButton = false 
}: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <Navbar showBackButton={showBackButton} />
      
      {/* Contenido principal */}
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Título y subtítulo */}
          {(title || subtitle) && (
            <div className="mb-8">
              {title && (
                <h1 className="text-2xl font-bold mb-2">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-base text-gray-600">
                  {subtitle}
                </p>
              )}
            </div>
          )}
          
          {children}
        </div>
      </main>
    </div>
  );
}
