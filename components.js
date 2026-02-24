import { AppState } from './store.js';

export const Components = {
    Dashboard: () => {
        const stats = AppState.getStats();
        return `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                ${['Total Students', 'Present Today', 'Attendance Rate', 'Sections Active'].map((label, i) => {
                    const values = [stats.totalStudents, stats.presentToday, stats.attendanceRate + '%', stats.sections.length];
                    const icons = ['users', 'user-check', 'percent', 'layers'];
                    return `
                        <div class="kpi-card bg-white p-6 rounded-3xl shadow-sm border border-pink-50">
                            <div class="flex justify-between items-start mb-4">
                                <div class="p-3 bg-pink-50 rounded-2xl text-pink-600">
                                    <i data-lucide="${icons[i]}" class=\"w-6 h-6\"></i>
                                </div>
                                <span class="text-xs font-bold text-pink-500 bg-pink-50 px-2 py-1 rounded-full">+ Live</span>
                            </div>
                            <h3 class="text-slate-500 text-sm font-medium">${label}</h3>
                            <p class="text-3xl font-bold text-slate-800">${values[i]}</p>
                        </div>
                    `;
                }).join('')}
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div class="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-pink-50 p-8">
                    <h3 class="text-lg font-bold mb-6 flex items-center gap-2">
                        <i data-lucide="bar-chart-3" class="w-5 h-5 text-pink-500"></i>
                        Section Performance
                    </h3>
                    <div class="space-y-6">
                        ${stats.sections.map(sec => `
                            <div>
                                <div class="flex justify-between mb-2 items-end">
                                    <div>
                                        <span class="font-bold text-slate-700">${sec.name}</span>
                                        <span class="text-xs text-slate-400 ml-2">${sec.present} / ${sec.total} present</span>
                                    </div>
                                    <span class="text-sm font-bold text-pink-600">${sec.percent}%</span>
                                </div>
                                <div class="w-full bg-pink-50 h-3 rounded-full overflow-hidden">
                                    <div class="bg-pink-500 h-full transition-all duration-1000" style="width: ${sec.percent}%"></div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="bg-white rounded-3xl shadow-sm border border-pink-50 p-8">
                    <h3 class="text-lg font-bold mb-6 flex items-center gap-2">
                        <i data-lucide="activity" class="w-5 h-5 text-pink-500"></i>
                        Live Activity
                    </h3>
                    <div class="space-y-4 custom-scrollbar overflow-y-auto max-h-[350px] pr-2">
                        ${stats.recentActivity.length ? stats.recentActivity.map(act => `
                            <div class="flex items-center gap-4 p-3 rounded-2xl bg-pink-50/50 border border-pink-50">
                                <div class="w-10 h-10 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center font-bold text-xs">
                                    ${act.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </div>
                                <div class="flex-1 min-w-0">
                                    <p class="text-sm font-bold text-slate-800 truncate">${act.name}</p>
                                    <p class="text-xs text-pink-500 font-medium">${act.section}</p>
                                </div>
                                <div class="text-[10px] font-medium text-slate-400">
                                    ${new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        `).join('') : '<div class="text-center py-10 text-slate-400 text-sm italic">No scans today yet...</div>'}
                    </div>
                </div>
            </div>
        `;
    },

    Students: () => {
        return `
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h3 class="text-xl font-bold text-slate-800">Student Directory</h3>
                    <p class="text-slate-500 text-sm">Manage student records and facial data</p>
                </div>
                <div class="flex items-center gap-3 w-full md:w-auto">
                    <div class="relative flex-1 md:w-64">
                        <i data-lucide="search" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"></i>
                        <input id="student-search" type="text" placeholder="Search by name or LRN..." 
                            class="w-full pl-10 pr-4 py-2 bg-white border border-pink-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/20 transition-all">
                    </div>
                    <button id="btn-add-student" class="bg-pink-600 hover:bg-pink-700 text-white px-6 py-2.5 rounded-xl flex items-center gap-2 font-semibold shadow-lg shadow-pink-200 transition-all text-sm whitespace-nowrap">
                        <i data-lucide="user-plus" class="w-4 h-4"></i>
                        Add Student
                    </button>
                </div>
            </div>

            <div class="bg-white rounded-3xl shadow-sm border border-pink-50 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-pink-50/50 text-pink-900 text-xs uppercase tracking-widest font-bold">
                                <th class="px-8 py-4">Student Name</th>
                                <th class="px-8 py-4">LRN</th>
                                <th class="px-8 py-4">Section</th>
                                <th class="px-8 py-4">Facial Data</th>
                                <th class="px-8 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-pink-50">
                            ${AppState.students.length ? AppState.students.map(s => `
                                <tr class="hover:bg-pink-50/20 transition-colors">
                                    <td class="px-8 py-5">
                                        <div class="flex items-center gap-3">
                                            <div class="w-8 h-8 rounded-full bg-pink-100 text-pink-700 flex items-center justify-center font-bold text-[10px]">
                                                ${s.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                            </div>
                                            <span class="font-semibold text-slate-700">${s.name}</span>
                                        </div>
                                    </td>
                                    <td class="px-8 py-5 text-slate-500 font-mono text-sm">${s.lrn}</td>
                                    <td class="px-8 py-5">
                                        <span class="px-3 py-1 bg-pink-50 text-pink-600 rounded-full text-xs font-bold">${s.section}</span>
                                    </td>
                                    <td class="px-8 py-5">
                                        <div class="flex items-center gap-2">
                                            <div class="w-2 h-2 rounded-full ${s.descriptor ? 'bg-pink-500' : 'bg-red-400'}"></div>
                                            <span class="text-xs text-slate-500">${s.descriptor ? 'Active' : 'Missing'}</span>
                                        </div>
                                    </td>
                                    <td class="px-8 py-5 text-right">
                                        <button class="btn-delete-student text-slate-300 hover:text-pink-600 transition-colors p-1" data-lrn="${s.lrn}" data-name="${s.name}">
                                            <i data-lucide="trash-2" class="w-5 h-5"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" class="px-8 py-20 text-center text-slate-400 italic">No students registered in the system.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    Scan: () => {
        return `
            <div class="space-y-8">
                <div class="relative w-full h-[600px] rounded-3xl overflow-hidden bg-pink-950 shadow-2xl">
                    <video id="scan-video" autoplay muted playsinline class="w-full h-full object-cover"></video>
                    <canvas id="scan-overlay" class="absolute inset-0 w-full h-full"></canvas>
                    
                    <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div class="w-64 h-64 border-2 border-white/20 rounded-3xl relative">
                            <div class="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-pink-500 rounded-tl-xl"></div>
                            <div class="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-pink-500 rounded-tr-xl"></div>
                            <div class="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-pink-500 rounded-bl-xl"></div>
                            <div class="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-pink-500 rounded-br-xl"></div>
                            <div class="absolute top-0 left-0 w-full h-[2px] bg-pink-400 shadow-[0_0_15px_#f472b6] animate-scan-line"></div>
                        </div>
                    </div>

                    <div class="absolute top-8 left-8 flex items-center gap-4">
                        <div class="bg-pink-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg backdrop-blur-md bg-opacity-90">
                            <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            <span class="text-sm font-bold tracking-tight">LIVE RECOGNITION</span>
                        </div>
                    </div>

                    <!-- Present Pop-up Notification -->
                    <div id="present-popup" class="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 scale-95 transition-all duration-300 z-50">
                        <div class="bg-pink-600 text-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col items-center gap-4 border-4 border-white/20">
                            <div class="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                                <i data-lucide="check-circle-2" class="w-12 h-12"></i>
                            </div>
                            <div class="text-center">
                                <h4 class="text-2xl font-black uppercase tracking-widest">Present</h4>
                                <p class="student-name text-lg font-medium mt-1">--</p>
                                <p class="student-lrn text-xs font-bold opacity-70 mt-1">--</p>
                            </div>
                        </div>
                    </div>

                    <div class="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-md px-4">
                        <div id="scan-feedback" class="bg-pink-900/40 backdrop-blur-xl border border-pink-500/30 p-6 rounded-3xl text-center text-white">
                            <p class="text-lg font-medium opacity-90">Align face within frame</p>
                            <p class="text-xs uppercase tracking-[0.2em] mt-2 opacity-60">Biometric Recognition Active</p>
                        </div>
                    </div>
                </div>

                <!-- Export Section -->
                <div class="bg-white rounded-3xl shadow-sm border border-pink-100 p-8">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <h3 class="text-xl font-bold text-slate-800">Export Attendance Logs</h3>
                            <p class="text-slate-500 text-sm mt-1">Download attendance reports for specific sections as Excel-compatible CSV files.</p>
                        </div>
                        <div class="flex flex-wrap gap-3">
                            ${AppState.sections.map(section => `
                                <button class="btn-export-attendance px-6 py-3 bg-white border-2 border-pink-100 hover:border-pink-500 hover:text-pink-600 text-slate-600 font-bold rounded-2xl transition-all flex items-center gap-2 text-sm shadow-sm" data-section="${section}">
                                    <i data-lucide="download" class="w-4 h-4"></i>
                                    ${section}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    RegistrationModal: () => {
        return `
            <div class="bg-white w-full max-w-3xl rounded-[2.5rem] shadow-2xl p-10 relative pointer-events-auto transform transition-all overflow-y-auto max-h-[95vh] border-t-8 border-pink-500">
                <button id="close-modal" class="absolute top-8 right-8 text-slate-400 hover:text-pink-600 p-2">
                    <i data-lucide="x" class="w-6 h-6"></i>
                </button>
                
                <div class="mb-10">
                    <h2 class="text-3xl font-bold text-slate-800 mb-2">Register Student</h2>
                    <p class="text-slate-500">Add a new student to the biometric database.</p>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div class="space-y-6">
                        <div>
                            <label class="block text-xs font-bold text-pink-400 mb-2 uppercase tracking-widest">Full Name</label>
                            <input type="text" id="reg-name" placeholder="John Doe" 
                                class="w-full px-5 py-4 rounded-2xl border border-pink-100 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none transition-all font-medium">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-pink-400 mb-2 uppercase tracking-widest">LRN (11-12 Digits)</label>
                            <input type="text" id="reg-lrn" maxlength="12" placeholder="106928327129"
                                class="w-full px-5 py-4 rounded-2xl border border-pink-100 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none transition-all font-mono">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-pink-400 mb-2 uppercase tracking-widest">Section</label>
                            <div class="relative">
                                <select id="reg-section" class="w-full px-5 py-4 rounded-2xl border border-pink-100 focus:border-pink-500 focus:ring-4 focus:ring-pink-500/10 outline-none transition-all bg-white appearance-none font-medium cursor-pointer">
                                    ${AppState.sections.map(s => `<option value="${s}">${s}</option>`).join('')}
                                </select>
                                <i data-lucide="chevron-down" class="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-pink-400 pointer-events-none"></i>
                            </div>
                        </div>
                    </div>

                    <div class="flex flex-col">
                        <label class="block text-xs font-bold text-pink-400 mb-2 uppercase tracking-widest">Facial Capture</label>
                        <div class="relative flex-1 aspect-square bg-pink-950 rounded-[2rem] overflow-hidden shadow-inner border-8 border-pink-50 group">
                            <video id="reg-video" autoplay muted playsinline class="w-full h-full object-cover grayscale opacity-50 transition-all duration-500 group-hover:grayscale-0"></video>
                            <div id="reg-status" class="absolute inset-0 flex flex-col items-center justify-center text-white text-center p-6">
                                <i data-lucide="camera" class="w-12 h-12 mb-4 opacity-40"></i>
                                <span class="text-[10px] font-black uppercase tracking-[0.2em] opacity-50">Initializing Stream</span>
                            </div>
                        </div>
                        <p class="mt-4 text-[10px] text-pink-400 text-center uppercase tracking-widest font-bold leading-relaxed">
                            Look directly into the camera<br>Maintain neutral expression
                        </p>
                    </div>
                </div>

                <div class="mt-12 flex flex-col md:flex-row gap-4">
                    <button id="cancel-reg" class="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-pink-50 transition-all border border-pink-50">Cancel</button>
                    <button id="save-student" class="flex-[2] py-4 bg-pink-600 hover:bg-pink-700 text-white rounded-2xl font-bold shadow-xl shadow-pink-200 transition-all flex items-center justify-center gap-2">
                        <i data-lucide="shield-check" class="w-5 h-5"></i>
                        Complete Registration
                    </button>
                </div>
            </div>
        `;
    }
};
