import { useState, useEffect } from 'react';
import { useStudentProfile } from '../contexts/StudentProfileContext';
import { Sparkles, X, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

type StepType = 'schooling' | 'exam' | 'course' | 'college' | 'career';

interface RoadmapStep {
  id: string;
  type: StepType;
  title: string;
  description?: string;
}

const CAREER_OPTIONS = [
 { id: 'software-engineer', title: 'Software Engineer' },
 { id: 'data-scientist', title: 'Data Scientist' },
 { id: 'mbbs', title: 'Doctor / MBBS' },
 { id: 'chartered-accountant', title: 'Chartered Accountant' },
];

export default function CareerExplorerPage() {
 const { saveRoadmap } = useStudentProfile();
 const [steps, setSteps] = useState<RoadmapStep[]>([
 { id: 'start-1', type: 'schooling', title: '10th Grade', description: 'Secondary Education' }
 ]);
 const [isAdding, setIsAdding] = useState(false);
 const [newStepType, setNewStepType] = useState<StepType>('course');
 const [newStepValue, setNewStepValue] = useState('');
 const [isSaved, setIsSaved] = useState(false);
 const [colleges, setColleges] = useState<any[]>([]);
 const [exams, setExams] = useState<any[]>([]);
 const careers = CAREER_OPTIONS;

 useEffect(() => {
 api.colleges.list().then(data => setColleges(data.results || data));
 api.exams.list().then(data => setExams(data.results || data));
 }, []);

 // Dummy courses for the 'course' type
 const courses = [
 'B.Tech Computer Science',
 'B.Tech Mechanical',
 'MBBS',
 'B.Com (Hons)',
 'BBA',
 'BA Economics',
 'LLB',
 'B.Des'
 ];

 const handleAddStep = (e: React.FormEvent) => {
 e.preventDefault();
 if (!newStepValue) return;

 let title = newStepValue;
 let description = '';

 if (newStepType === 'exam') {
 const exam = exams.find((ex: any) => ex.id === newStepValue);
 if (exam) {
 title = exam.name;
 description = exam.category.toUpperCase();
 }
 } else if (newStepType === 'college') {
 const college = colleges.find((c: any) => c.id === newStepValue);
 if (college) {
 title = college.name;
 description = `${college.city}, ${college.state}`;
 }
 } else if (newStepType === 'career') {
 const career = careers.find((c: any) => c.id === newStepValue);
 if (career) {
 title = career.title;
 description = 'Career Path';
 }
 }

 setSteps([...steps, {
 id: `step-${Date.now()}`,
 type: newStepType,
 title,
 description
 }]);
 setIsAdding(false);
 setNewStepValue('');
 };

 const handleSaveRoadmap = () => {
   saveRoadmap({
     id: `roadmap-${Date.now()}`,
     createdAt: new Date().toISOString(),
     steps,
   });
   setIsSaved(true);
 };

 return (
 <div className="min-h-screen bg-[#F6F7FB]">
 <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
 <div className="bg-white rounded-2xl shadow-sm border border-[#E3E8EF]">
 <div className="p-6 border-b border-[#E3E8EF]">
 <h1 className="text-2xl font-bold text-[#0A2540] flex items-center gap-2 font-sans">
 <Sparkles className="text-[#635BFF]" />
 Career Explorer
 </h1>
 <p className="text-[#697386] text-sm mt-1 font-sans">
 Build your roadmap by adding schools, exams, courses, colleges, and careers
 </p>
 </div>

 <div className="p-6 space-y-6">
 {/* Step list */}
 {steps.length > 0 && (
 <div className="space-y-3">
 {steps.map((step, i) => (
 <div key={step.id} className="flex items-start gap-4 bg-white p-4 rounded-xl border border-[#E3E8EF]">
 <div className="flex flex-col items-center gap-2 min-w-[32px]">
 <div className="w-8 h-8 rounded-full bg-[#635BFF] flex items-center justify-center text-white font-bold text-sm">
 {i + 1}
 </div>
 {i < steps.length - 1 && <div className="w-0.5 h-full bg-[#E3E8EF] flex-1" />}
 </div>
 <div>
 <h3 className="font-semibold text-[#0A2540]">{step.title}</h3>
 {step.description && <p className="text-xs text-[#697386]">{step.description}</p>}
 </div>
 </div>
 ))}
 </div>
 )}

 {/* Add step button */}
 <button
 onClick={() => setIsAdding(true)}
 className="w-full py-3 px-4 bg-white border border-[#E3E8EF] text-[#0A2540] font-semibold rounded-xl hover:bg-slate-50 transition-colors font-sans"
 >
 + Add Roadmap Step
 </button>

 {/* Add step form */}
 {isAdding && (
 <form onSubmit={handleAddStep} className="bg-white p-6 rounded-xl border border-[#E3E8EF] space-y-4">
 <div className="flex items-center justify-between mb-4">
 <h2 className="font-semibold text-[#0A2540]">Add New Step</h2>
 <button
 type="button"
 onClick={() => setIsAdding(false)}
 className="text-[#9DA6B4] hover:text-[#0A2540]"
 >
 <X size={20} />
 </button>
 </div>

 <div>
 <label className="block text-sm font-semibold text-[#425466] mb-2 font-sans">Step Type</label>
 <select
 value={newStepType}
 onChange={e => setNewStepType(e.target.value as StepType)}
 className="w-full px-4 py-2.5 bg-white border border-[#E3E8EF] rounded-xl outline-none focus:border-[#635BFF] transition-colors font-sans"
 >
 <option value="schooling">Schooling (10th/12th)</option>
 <option value="exam">Entrance Exam</option>
 <option value="course">Course/Degree</option>
 <option value="college">College/University</option>
 <option value="career">Career</option>
 </select>
 </div>

 <div>
 <label className="block text-sm font-semibold text-[#425466] mb-2 font-sans">Select {newStepType}</label>

 {newStepType === 'exam' && (
 <select required value={newStepValue} onChange={e => setNewStepValue(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-[#E3E8EF] rounded-xl outline-none focus:border-[#635BFF] transition-colors font-sans">
 <option value="">-- Choose Exam --</option>
 {exams.map((ex: any) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
 </select>
 )}

 {newStepType === 'college' && (
 <select required value={newStepValue} onChange={e => setNewStepValue(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-[#E3E8EF] rounded-xl outline-none focus:border-[#635BFF] transition-colors font-sans">
 <option value="">-- Choose College --</option>
 {colleges.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
 </select>
 )}

 {newStepType === 'career' && (
 <select required value={newStepValue} onChange={e => setNewStepValue(e.target.value)} className="w-full px-4 py-2.5 bg-white border border-[#E3E8EF] rounded-xl outline-none focus:border-[#635BFF] transition-colors font-sans">
 <option value="">-- Choose Career --</option>
 {careers.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}
 </select>
 )}

 {(newStepType === 'course' || newStepType === 'schooling') && (
 <input
 type="text"
 required
 value={newStepValue}
 onChange={e => setNewStepValue(e.target.value)}
 placeholder={newStepType === 'course' ?"e.g. B.Tech Computer Science":"e.g. 12th Grade (PCM)"}
 className="w-full px-4 py-2.5 bg-white border border-[#E3E8EF] rounded-xl outline-none focus:border-[#635BFF] transition-colors font-sans"
 list={newStepType === 'course' ?"course-suggestions": undefined}
 />
 )}
 <datalist id="course-suggestions" className="font-sans">
 {courses.map((c: string) => <option key={c} value={c} />)}
 </datalist>
 </div>

 <div className="flex gap-3 pt-4">
 <button
 type="button"
 onClick={() => setIsAdding(false)}
 className="px-5 py-2.5 text-[#697386] hover:text-[#0A2540] hover:bg-[#F6F7FB] rounded-xl font-medium transition-colors cursor-pointer font-sans"
 >
 Cancel
 </button>
 <button
 type="submit"
 disabled={!newStepValue}
 className="btn-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50 cursor-pointer font-sans"
 >
 Add Step <Sparkles size={16} />
 </button>
 </div>
 </form>
 )}

 {/* Actions */}
 <div className="pt-6 border-t border-[#E3E8EF] flex items-center justify-between">
 <button
 onClick={() => setSteps([])}
 className="text-red-600 hover:text-red-700 text-sm font-medium font-sans"
 >
 Clear All
 </button>

 {isSaved ? (
 <span className="text-[#0BBF8A] font-medium font-sans flex items-center gap-2">
 <CheckCircle2 size={16} />
 Roadmap Saved!
 </span>
 ) : (
 <button
 onClick={handleSaveRoadmap}
 className="btn-primary px-6 py-2.5 flex items-center gap-2 font-sans"
 >
 Save Roadmap <Sparkles size={16} />
 </button>
 )}
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}