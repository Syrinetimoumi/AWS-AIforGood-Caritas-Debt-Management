import React from 'react';

export const CaritasLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="100" height="100" rx="8" fill="#dc2626" />
    <path d="M50 10V90M10 50H90" stroke="white" strokeWidth="14" strokeLinecap="square" />
    {/* Stylized flame/waves overlay to mimic the specific cross style */}
    <path d="M50 10C65 10 60 30 70 30C80 30 90 20 90 20" stroke="#dc2626" strokeWidth="4" fill="none" opacity="0.2"/>
    <path d="M50 90C35 90 40 70 30 70C20 70 10 80 10 80" stroke="#dc2626" strokeWidth="4" fill="none" opacity="0.2"/>
    <path d="M10 50C10 35 30 40 30 30C30 20 20 10 20 10" stroke="#dc2626" strokeWidth="4" fill="none" opacity="0.2"/>
    <path d="M90 50C90 65 70 60 70 70C70 80 80 90 80 90" stroke="#dc2626" strokeWidth="4" fill="none" opacity="0.2"/>
  </svg>
);