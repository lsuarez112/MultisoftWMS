import React from 'react';
import { Navbar, Footer } from '@/components';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string | React.ReactNode;
  subtitle?: string;
}

export default function AppLayout({ 
  children, 
  title, 
  subtitle
}: AppLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <Navbar />
      
      {/* Contenido principal */}
      <main className="flex-1 p-6 min-h-[calc(100vh-200px)] bg-gray-50">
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
      
      {/* Footer */}
      <Footer />
    </div>
  );
}
