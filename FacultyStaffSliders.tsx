import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Users, Award, ArrowRight } from 'lucide-react';
import { GoverningPerson } from '../types';

interface FacultyStaffSlidersProps {
  persons: GoverningPerson[];
  onNavigate: (slug: string) => void;
  onSelectPerson?: (person: GoverningPerson) => void;
}

export const FacultyStaffSliders: React.FC<FacultyStaffSlidersProps> = ({
  persons,
  onNavigate,
  onSelectPerson
}) => {
  // Filter Teachers (faculty, plus principal & it_consultant if needed)
  const teachers = persons.filter(
    p => p.personType === 'teacher' || p.role === 'faculty' || p.role === 'principal' || p.role === 'it_consultant'
  );

  // Filter Staff members
  const staffMembers = persons.filter(
    p => p.personType === 'staff' || p.role === 'staff'
  );

  // Sliders state
  const [teacherIndex, setTeacherIndex] = useState(0);
  const [staffIndex, setStaffIndex] = useState(0);
  const [isTeacherPaused, setIsTeacherPaused] = useState(false);
  const [isStaffPaused, setIsStaffPaused] = useState(false);

  // Cards visible per view based on typical column width: 4 on desktop, 3 on tablet, 2 on mobile
  const visibleCards = 4;

  // Auto-slide teachers every 3.5 seconds
  useEffect(() => {
    if (teachers.length <= visibleCards || isTeacherPaused) return;
    const interval = setInterval(() => {
      setTeacherIndex(prev => (prev + 1) % (teachers.length - visibleCards + 1));
    }, 3500);
    return () => clearInterval(interval);
  }, [teachers.length, isTeacherPaused, visibleCards]);

  // Auto-slide staff every 4 seconds
  useEffect(() => {
    if (staffMembers.length <= visibleCards || isStaffPaused) return;
    const interval = setInterval(() => {
      setStaffIndex(prev => (prev + 1) % (staffMembers.length - visibleCards + 1));
    }, 4000);
    return () => clearInterval(interval);
  }, [staffMembers.length, isStaffPaused, visibleCards]);

  const maxTeacherIndex = Math.max(0, teachers.length - visibleCards);
  const maxStaffIndex = Math.max(0, staffMembers.length - visibleCards);

  const prevTeacher = () => {
    setTeacherIndex(prev => Math.max(0, prev - 1));
  };

  const nextTeacher = () => {
    setTeacherIndex(prev => Math.min(maxTeacherIndex, prev + 1));
  };

  const prevStaff = () => {
    setStaffIndex(prev => Math.max(0, prev - 1));
  };

  const nextStaff = () => {
    setStaffIndex(prev => Math.min(maxStaffIndex, prev + 1));
  };

  return (
    <div className="w-full space-y-6 my-6">
      {/* 1. TEACHERS & FACULTY SLIDER */}
      <div 
        className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden"
        onMouseEnter={() => setIsTeacherPaused(true)}
        onMouseLeave={() => setIsTeacherPaused(false)}
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-800 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700/60 flex items-center justify-center border border-emerald-400/30">
              <Award className="w-4 h-4 text-amber-300" />
            </div>
            <div>
              <h3 className="font-bold text-sm md:text-base leading-tight">
                সম্মানিত শিক্ষক ও অনুষদ সদস্যবৃন্দ
              </h3>
              <p className="text-[11px] text-emerald-200">
                রাজশাহী কোর্ট কলেজের পাঠদান ও শিক্ষা কার্যক্রমে নিয়োজিত শিক্ষক পরিষদ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Prev / Next controls */}
            <div className="hidden sm:flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={prevTeacher}
                disabled={teacherIndex === 0}
                aria-label="Previous teachers"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextTeacher}
                disabled={teacherIndex >= maxTeacherIndex}
                aria-label="Next teachers"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* All Teachers Action Button */}
            <button
              type="button"
              onClick={() => onNavigate('faculty-list')}
              className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-transform transform active:scale-95 cursor-pointer"
            >
              <span>সকল শিক্ষক</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel Window */}
        <div className="p-4 bg-slate-50/70 overflow-hidden relative">
          <div 
            className="flex gap-3.5 transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${teacherIndex * (100 / visibleCards)}%)`
            }}
          >
            {teachers.map((teacher) => (
              <div
                key={teacher.id}
                onClick={() => onSelectPerson?.(teacher)}
                className="w-[calc(50%-7px)] sm:w-[calc(33.333%-10px)] md:w-[calc(25%-10.5px)] shrink-0 bg-white rounded-lg border border-gray-200 p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-md hover:border-emerald-500 transition-all cursor-pointer group"
              >
                <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-md overflow-hidden bg-gray-100 border border-gray-200 mb-2.5 relative shrink-0">
                  <img
                    src={teacher.photoUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80"}
                    alt={teacher.nameBn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                </div>
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-1 group-hover:text-emerald-800 transition-colors">
                  {teacher.nameBn}
                </h4>
                <p className="text-[11px] font-medium text-emerald-700 line-clamp-1 mt-0.5">
                  {teacher.designation}
                </p>
                {teacher.department && (
                  <span className="text-[10px] text-gray-500 line-clamp-1 mt-0.5 font-sans">
                    {teacher.department}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. STAFF MEMBERS SLIDER */}
      <div 
        className="bg-white rounded-xl border border-gray-200/90 shadow-xs overflow-hidden"
        onMouseEnter={() => setIsStaffPaused(true)}
        onMouseLeave={() => setIsStaffPaused(false)}
      >
        {/* Header Bar */}
        <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center border border-slate-600">
              <Users className="w-4 h-4 text-emerald-400" />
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
            {/* Prev / Next controls */}
            <div className="hidden sm:flex items-center gap-1 mr-1">
              <button
                type="button"
                onClick={prevStaff}
                disabled={staffIndex === 0}
                aria-label="Previous staff"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextStaff}
                disabled={staffIndex >= maxStaffIndex}
                aria-label="Next staff"
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* All Staff Action Button */}
            <button
              type="button"
              onClick={() => onNavigate('staff-list')}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center gap-1.5 transition-transform transform active:scale-95 cursor-pointer"
            >
              <span>সকল কর্মচারী</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Carousel Window */}
        <div className="p-4 bg-slate-50/70 overflow-hidden relative">
          <div 
            className="flex gap-3.5 transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${staffIndex * (100 / visibleCards)}%)`
            }}
          >
            {staffMembers.map((staff) => (
              <div
                key={staff.id}
                onClick={() => onSelectPerson?.(staff)}
                className="w-[calc(50%-7px)] sm:w-[calc(33.333%-10px)] md:w-[calc(25%-10.5px)] shrink-0 bg-white rounded-lg border border-gray-200 p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-md hover:border-slate-500 transition-all cursor-pointer group"
              >
                <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-md overflow-hidden bg-gray-100 border border-gray-200 mb-2.5 relative shrink-0">
                  <img
                    src={staff.photoUrl || "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80"}
                    alt={staff.nameBn}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                </div>
                <h4 className="font-bold text-gray-900 text-xs sm:text-sm line-clamp-1 group-hover:text-emerald-800 transition-colors">
                  {staff.nameBn}
                </h4>
                <p className="text-[11px] font-medium text-slate-700 line-clamp-1 mt-0.5">
                  {staff.designation}
                </p>
                {staff.department && (
                  <span className="text-[10px] text-gray-500 line-clamp-1 mt-0.5 font-sans">
                    {staff.department}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
