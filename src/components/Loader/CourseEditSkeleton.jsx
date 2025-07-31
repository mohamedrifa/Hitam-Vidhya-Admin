import React from 'react';

function CourseEditSkeleton() {
  return (
    <div className="p-6 space-y-8 animate-pulse">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-slate-200 rounded-2xl" />
        <div className="space-y-2">
          <div className="h-6 w-48 bg-slate-200 rounded" />
          <div className="h-4 w-64 bg-slate-100 rounded" />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow p-8 space-y-6 border border-slate-100">
        <div className="h-6 w-64 bg-slate-200 rounded" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-32 bg-slate-200 rounded" />
              <div className="h-10 w-full bg-slate-100 rounded-xl" />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <div className="h-4 w-32 bg-slate-200 rounded" />
          <div className="h-40 w-full bg-slate-100 rounded-xl" />
        </div>

        <div className="flex justify-end space-x-4 pt-6">
          <div className="h-10 w-24 bg-slate-200 rounded-xl" />
          <div className="h-10 w-32 bg-slate-300 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default CourseEditSkeleton;
