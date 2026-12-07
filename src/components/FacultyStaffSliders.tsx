import React, { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Users, Award, ArrowRight } from 'lucide-react';
import { GoverningPerson } from '../types';

interface FacultyStaffSlidersProps {
  persons: GoverningPerson[];
  onNavigate: (slug: string) => void;
  onSelectPerson?: (person: GoverningPerson) => void;
}

// Responsive visible count: 2 on mobile, 3 on tablet, 4 on desktop.
function useVisibleCount(): number {
  const getCount = () => {
    if (typeof window === 'undefined') return 4;
    if (window.innerWidth < 640) return 2;
    if (window.innerWidth < 1024) return 3;
    return 4;
  };
  const [visible, setVisible] = useState<number>(getCount);
  useEffect(() => {
    const onResize = () => setVisible(getCount());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return visible;
}

export const FacultyStaffSliders: React.FC<FacultyStaffSlidersProps> = ({
  persons,
  onNavigate,
  onSelectPerson
}) => {
  // Data comes straight from the admin database (Firestore governing_body,
  // edited in the AdminDashboard Leadership tab) via the persons prop.
  // Filter Teachers (faculty, plus principal & it_consultant if needed)
  const teachers = persons.filter(
    p => p.personType === 'teacher' || p.role === 'faculty' || p.role === 'principal' || p.role === 'it_consultant'
  );

  // Filter Staff members
  const staffMembers = persons.filter(
    p => p.personType === 'staff' || p.role === 'staff'
  );

  const visible = useVisibleCount();

  // Sliders state
  const [teacherIndex, setTeacherIndex] = useState(0);
  const [staffIndex, setStaffIndex] = useState(0);
  const [isTeacherPaused, setIsTeacherPaused] = useState(false);
  const [isStaffPaused, setIsStaffPaused] = useState(false);

  const maxTeacherIndex = Math.max(0, teachers.length - visible);
  const maxStaffIndex = Math.max(0, staffMembers.length - visible);

  // Reset + clamp indices when the people list or the visible count changes
  // (e.g. after an admin edit, or a window resize to a wider screen).
  useEffect(() => {
    setTeacherIndex(0);
    setStaffIndex(0);
  }, [persons]);
  useEffect(() => {
    setTeacherIndex(prev => Math.min(prev, maxTeacherIndex));
    setStaffIndex(prev => Math.min(prev, maxStaffIndex));
  }, [maxTeacherIndex, maxStaffIndex]);

  // Auto-slide teachers every 3.5 seconds (wraps back to the start)
  useEffect(() => {
    if (teachers.length <= visible || isTeacherPaused) return;
    const interval = setInterval(() => {
      setTeacherIndex(prev => (prev >= maxTeacherIndex ? 0 : prev + 1));
    }, 3500);
    return () => clearInterval(interval);
  }, [teachers.length, visible, maxTeacherIndex, isTeacherPaused]);

  // Auto-slide staff every 4 seconds (wraps back to the start)
  useEffect(() => {
    if (staffMembers.length <= visible || isStaffPaused) return;
    const interval = setInterval(() => {
      setStaffIndex(prev => (prev >= maxStaffIndex ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, [staffMembers.length, visible, maxStaffIndex, isStaffPaused]);

  const prevTeacher = useCallback(() => {
    setTeacherIndex(prev => Math.max(0, prev - 1));
  }, []);
  const nextTeacher = useCallback(() => {
    setTeacherIndex(prev => Math.min(maxTeacherIndex, prev + 1));
  }, [maxTeacherIndex]);
  const prevStaff = useCallback(() => {
    setStaffIndex(prev => Math.max(0, prev - 1));
  }, []);
  const nextStaff = useCallback(() => {
    setStaffIndex(prev => Math.min(maxStaffIndex, prev + 1));
  }, [maxStaffIndex]);

  // Each slide slot is exactly 100/visible % wide (gutter via inner padding),
  // so translating by index * (100/visible)% moves exactly one card per step.
  const slotWidth = `${100 / visible}%`;
  const step = 100 / visible;

  const renderPersonCard = (person: GoverningPerson, hoverBorder: string) => (
    <div
      key={person.id}
      onClick={() => onSelectPerson?.(person)}
      className="shrink-0 px-[7px]"
      style={{ width: slotWidth }}
    >
      <div
        className={`bg-white rounded-lg border border-gray-200 p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-md ${hoverBorder} transition-all cursor-pointer group h-full`}
      >
        <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-md overflow-hidden bg-gray-100 border border-gray-200 mb-2.5 relative shrink-0">
          <img
            src={person.photoUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80"}
            alt={person.nameBn}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
        </div>
        <h4 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-1 group-hover:text-[var(--theme-primary)] transition-colors">
          {person.nameBn}
        </h4>
        <p className="text-[11px] font-medium text-[var(--theme-primary)] line-clamp-1 mt-0.5">
          {person.designation}
        </p>
        {person.department && (
          <span className="text-[10px] text-gray-500 line-clamp-1 mt-0.5 font-sans">
            {person.department}
          </span>
        )}
      </div>
    </div>
  );

  const renderDots = (index: number, maxIndex: number, onSelect: (i: number) => void) => {
    if (maxIndex <= 0) return null;
    return (
      <div className="flex items-center justify-center gap-1.5 py-3">
        {Array.from({ length: maxIndex + 1 }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`স্লাইড ${i + 1} এ যান`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              i === index ? 'w-5 bg-[var(--theme-primary)]' : 'w-2 bg-gray-300 hover:bg-gray-400'
            }`}
          />
        ))}
      </div>
    );
  };

  const arrowBtn =
    'w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer';

  return (
    <div className="w-full space-y-6 my-6">
      {/* 1. TEACHERS & FACULTY SLIDER */}
      <div
        className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden"
        onMouseEnter={() => setIsTeacherPaused(true)}
        onMouseLeave={() => setIsTeacherPaused(false)}
        onTouchStart={() => setIsTeacherPaused(true)}
        onTouchEnd={() => setIsTeacherPaused(false)}
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-[var(--theme-dark)] to-[var(--theme-primary)] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--theme-primary)] flex items-center justify-center border border-[var(--theme-accent)]">
              <Award className="w-4 h-4 text-[var(--theme-accent)]" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base leading-tight">
                সম্মানিত শিক্ষক ও অনুষদ সদস্যবৃন্দ
              </h3>
              <p className="text-[11px] text-white/70">
                রাজশাহী কোর্ট কলেজের পাঠদান ও শিক্ষা কার্যক্রমে নিয়োজিত শিক্ষক পরিষদ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Prev / Next controls — always visible, including on mobile */}
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={prevTeacher}
                disabled={teacherIndex === 0}
                aria-label="Previous teachers"
                className={arrowBtn}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextTeacher}
                disabled={teacherIndex >= maxTeacherIndex}
                aria-label="Next teachers"
                className={arrowBtn}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* All Teachers Action Button */}
            <button
              type="button"
              onClick={() => onNavigate('faculty-list')}
              className="px-3.5 py-1.5 bg-[var(--theme-accent)] hover:bg-[var(--theme-accent)] text-[var(--theme-dark)] font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-transform transform active:scale-95 cursor-pointer"
            >
              <span>সকল শিক্ষক</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel Window */}
        {teachers.length === 0 ? (
          <div className="p-6 bg-slate-50/70 text-center text-xs text-gray-500">
            কোনো শিক্ষকের তথ্য যোগ করা হয়নি — অ্যাডমিন প্যানেল থেকে যোগ করুন
          </div>
        ) : (
          <div className="p-4 bg-slate-50/70 overflow-hidden relative">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${teacherIndex * step}%)` }}
            >
              {teachers.map((teacher) => renderPersonCard(teacher, 'hover:border-[var(--theme-primary)]'))}
            </div>
            {renderDots(teacherIndex, maxTeacherIndex, setTeacherIndex)}
          </div>
        )}
      </div>

      {/* 2. STAFF MEMBERS SLIDER */}
      <div
        className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden"
        onMouseEnter={() => setIsStaffPaused(true)}
        onMouseLeave={() => setIsStaffPaused(false)}
        onTouchStart={() => setIsStaffPaused(true)}
        onTouchEnd={() => setIsStaffPaused(false)}
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-slate-900 to-[var(--theme-dark)] text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-600">
              <Users className="w-4 h-4 text-[var(--theme-accent)]" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base leading-tight">
                কর্মচারীবৃন্দ ও কর্মকর্তা তালিকা
              </h3>
              <p className="text-[11px] text-gray-300">
                কলেজ প্রশাসন, ল্যাব ও সাধারণ সেবা বিভাগে নিয়োজিত কর্মচারীবৃন্দ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Prev / Next controls — always visible, including on mobile */}
            <div className="flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={prevStaff}
                disabled={staffIndex === 0}
                aria-label="Previous staff"
                className={arrowBtn}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextStaff}
                disabled={staffIndex >= maxStaffIndex}
                aria-label="Next staff"
                className={arrowBtn}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* All Staff Action Button */}
            <button
              type="button"
              onClick={() => onNavigate('staff-list')}
              className="px-3.5 py-1.5 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary)] text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-transform transform active:scale-95 cursor-pointer"
            >
              <span>সকল কর্মচারী</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel Window */}
        {staffMembers.length === 0 ? (
          <div className="p-6 bg-slate-50/70 text-center text-xs text-gray-500">
            কোনো কর্মচারীর তথ্য যোগ করা হয়নি — অ্যাডমিন প্যানেল থেকে যোগ করুন
          </div>
        ) : (
          <div className="p-4 bg-slate-50/70 overflow-hidden relative">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${staffIndex * step}%)` }}
            >
              {staffMembers.map((staff) => renderPersonCard(staff, 'hover:border-slate-500'))}
            </div>
            {renderDots(staffIndex, maxStaffIndex, setStaffIndex)}
          </div>
        )}
      </div>
    </div>
  );
};
