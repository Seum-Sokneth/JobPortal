// import React from 'react';
// import { Filter, RotateCcw, X } from 'lucide-react';
// import type { FilterState } from '../types/filterJob';

// interface JobFilterSidebarProps {
//   filters: FilterState;
//   setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
//   onReset: () => void;
//   isOpenMobile?: boolean;
//   onCloseMobile?: () => void;
// }

// const CATEGORIES = [
//   'All Categories',
//   'Software Engineering',
//   'Technology & IT',
//   'Design & Creative',
//   'Marketing & Sales',
//   'Finance & Accounting',
// ];

// const JOB_TYPES = ['Full-Time', 'Part-Time', 'Internship', 'Remote'];
// const EXPERIENCE_LEVELS = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];

// export const JobFilterSidebar: React.FC<JobFilterSidebarProps> = ({
//   filters,
//   setFilters,
//   onReset,
//   isOpenMobile,
//   onCloseMobile,
// }) => {
//   const handleCheckboxChange = (
//     field: 'jobTypes' | 'experienceLevels',
//     value: string
//   ) => {
//     setFilters((prev) => {
//       const current = prev[field];
//       const next = current.includes(value)
//         ? current.filter((item) => item !== value)
//         : [...current, value];
//       return { ...prev, [field]: next };
//     });
//   };

//   const handleReset = () => {
//     onReset();
//     onCloseMobile?.();
//   };

//   const content = (
//     <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
//       {/* Header */}
//       <div className="flex items-center justify-between pb-4 border-b border-slate-100">
//         <div className="flex items-center space-x-2 text-slate-900 font-bold">
//           <Filter className="h-5 w-5 text-indigo-600" />
//           <span>Filters</span>
//         </div>
//         <div className="flex items-center space-x-2">
//           <button
//             type="button"
//             onClick={handleReset}
//             className="text-xs font-semibold text-slate-500 hover:text-indigo-600 flex items-center space-x-1 transition-colors"
//           >
//             <RotateCcw className="h-3.5 w-3.5" />
//             <span>Reset</span>
//           </button>
//           {onCloseMobile && (
//             <button
//               type="button"
//               aria-label="Close filters"
//               onClick={onCloseMobile}
//               className="md:hidden text-slate-400 hover:text-slate-600"
//             >
//               <X className="h-5 w-5" />
//             </button>
//           )}
//         </div>
//       </div>

//       {/* Category Select */}
//       <div>
//         <label className="block text-sm font-semibold text-slate-800 mb-2">Category</label>
//         <select
//           aria-label="Filter by category"
//           value={filters.category}
//           onChange={(e) => setFilters((prev) => ({ ...prev, category: e.target.value }))}
//           className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
//         >
//           {CATEGORIES.map((cat) => (
//             <option key={cat} value={cat === 'All Categories' ? '' : cat}>
//               {cat}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Job Type Checkboxes */}
//       <div>
//         <label className="block text-sm font-semibold text-slate-800 mb-2">Job Type</label>
//         <div className="space-y-2">
//           {JOB_TYPES.map((type) => (
//             <label key={type} className="flex items-center space-x-3 text-sm text-slate-600 cursor-pointer">
//               <input
//                 type="checkbox"
//                 checked={filters.jobTypes.includes(type)}
//                 onChange={() => handleCheckboxChange('jobTypes', type)}
//                 className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
//               />
//               <span>{type}</span>
//             </label>
//           ))}
//         </div>
//       </div>

//       {/* Experience Level Checkboxes */}
//       <div>
//         <label className="block text-sm font-semibold text-slate-800 mb-2">Experience Level</label>
//         <div className="space-y-2">
//           {EXPERIENCE_LEVELS.map((level) => (
//             <label key={level} className="flex items-center space-x-3 text-sm text-slate-600 cursor-pointer">
//               <input
//                 type="checkbox"
//                 checked={filters.experienceLevels.includes(level)}
//                 onChange={() => handleCheckboxChange('experienceLevels', level)}
//                 className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
//               />
//               <span>{level}</span>
//             </label>
//           ))}
//         </div>
//       </div>

//       {/* Minimum Salary Slider */}
//       <div>
//         <div className="flex justify-between items-center mb-2">
//           <label className="text-sm font-semibold text-slate-800">Min Salary (Annual)</label>
//           <span className="text-xs font-bold text-indigo-600">${filters.minSalary.toLocaleString()}</span>
//         </div>
//         <input
//           aria-label="Minimum annual salary"
//           type="range"
//           min="0"
//           max="150000"
//           step="5000"
//           value={filters.minSalary}
//           onChange={(e) => setFilters((prev) => ({ ...prev, minSalary: Number(e.target.value) }))}
//           className="w-full accent-indigo-600 cursor-pointer"
//         />
//         <div className="flex justify-between text-[11px] text-slate-400 mt-1">
//           <span>$0</span>
//           <span>$150k+</span>
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <>
//       {/* Desktop Sidebar */}
//       <div className="hidden md:block w-72 flex-shrink-0">{content}</div>

//       {/* Mobile Drawer Overlay */}
//       {isOpenMobile && (
//         <div className="fixed inset-0 z-50 md:hidden bg-slate-900/40 backdrop-blur-sm flex justify-end">
//           <div className="w-full max-w-xs h-full bg-white p-4 overflow-y-auto">{content}</div>
//         </div>
//       )}
//     </>
//   );
// };
