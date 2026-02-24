import { AppState } from './store.js';
import { Components } from './components.js';
import { FaceMatcher } from './face_logic.js';

class App {
    constructor() {
        this.currentView = '';
        this.mount = document.getElementById('content-mount');
        this.modal = document.getElementById('modal-container');
        this.title = document.getElementById('view-title');
        this.activeStream = null;
        this.animationId = null;
        this.regInterval = null;

        this.init();
    }

    async init() {
        this.setupRouter();
        this.setupDate();
        this.setupStateListeners();
        
        console.log("Loading Face Models...");
        try {
            await FaceMatcher.init();
            await FaceMatcher.updateMatcher(AppState.students);
            console.log("Models Ready.");
        } catch (e) {
            console.error("Model initialization failed:", e);
            this.showToast("Failed to load AI models. Check connection.", "error");
        }
        
        lucide.createIcons();
    }

    setupRouter() {
        const handleRoute = () => {
            const hash = window.location.hash.replace('#', '') || 'dashboard';
            this.navigate(hash);
        };
        window.addEventListener('hashchange', handleRoute);
        handleRoute();
    }

    setupDate() {
        const updateDate = () => {
            const now = new Date();
            document.getElementById('date-display').textContent = now.toLocaleDateString('en-US', { 
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
            });
        };
        updateDate();
        setInterval(updateDate, 60000);
    }

    setupStateListeners() {
        window.addEventListener('stateChanged', () => {
            if (this.currentView === 'dashboard') this.renderDashboard();
            if (this.currentView === 'students') this.renderStudents();
            FaceMatcher.updateMatcher(AppState.students);
        });
    }

    navigate(view) {
        this.stopAllIntervals();
        this.stopCamera();

        this.currentView = view;
        this.title.textContent = view.charAt(0).toUpperCase() + view.slice(1);
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.dataset.view === view);
        });

        if (view === 'dashboard') this.renderDashboard();
        else if (view === 'students') this.renderStudents();
        else if (view === 'scan') this.renderScan();
        
        lucide.createIcons();
    }

    renderDashboard() {
        this.mount.innerHTML = Components.Dashboard();
        lucide.createIcons();
    }

    renderStudents() {
        this.mount.innerHTML = Components.Students();
        lucide.createIcons();
        
        document.getElementById('btn-add-student').onclick = () => this.openRegistration();
        
        const searchInput = document.getElementById('student-search');
        if (searchInput) {
            searchInput.oninput = (e) => {
                const term = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('tbody tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });
            };
        }

        document.querySelectorAll('.btn-delete-student').forEach(btn => {
            btn.onclick = () => {
                if (confirm(`Delete student ${btn.dataset.name}?`)) {
                    AppState.deleteStudent(btn.dataset.lrn);
                    this.showToast("Student record removed");
                }
            };
        });
    }

    renderScan() {
        this.mount.innerHTML = Components.Scan();
        lucide.createIcons();
        this.startAttendanceScanner();
        this.setupExportListeners();
    }

    setupExportListeners() {
        document.querySelectorAll('.btn-export-attendance').forEach(btn => {
            btn.onclick = () => {
                const section = btn.dataset.section;
                this.exportSectionAttendanceExcel(section);
            };
        });
    }

    exportSectionAttendanceExcel(section) {
        const records = AppState.attendance.filter(a => a.section === section);
        if (records.length === 0) {
            this.showToast(`No attendance records found for ${section}`, "error");
            return;
        }

        const data = records.map(record => {
            const dateObj = new Date(record.timestamp);
            return {
                "Full Name": record.name,
                "LRN": record.lrn,
                "Section": record.section,
                "Date": dateObj.toLocaleDateString(),
                "Time": dateObj.toLocaleTimeString()
            };
        });

        try {
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

            const timestamp = new Date().toISOString().split('T')[0];
            const fileName = `Attendance_${section.replace(/\s+/g, '_')}_${timestamp}.xlsx`;

            XLSX.writeFile(workbook, fileName);
            this.showToast(`Excel file for ${section} generated`);
        } catch (error) {
            console.error("Excel generation failed:", error);
            this.showToast("Failed to generate Excel file", "error");
        }
    }

    async startAttendanceScanner() {
        const video = document.getElementById('scan-video');
        const canvas = document.getElementById('scan-overlay');
        const feedback = document.getElementById('scan-feedback');
        const popup = document.getElementById('present-popup');

        if (!video) return;

        try {
            this.activeStream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                } 
            });
            video.srcObject = this.activeStream;
            
            video.onloadedmetadata = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                this.runRecognitionLoop(video, canvas, feedback, popup);
            };
        } catch (err) {
            console.error(err);
            this.showToast("Camera access denied", "error");
        }
    }

    async runRecognitionLoop(video, canvas, feedback, popup) {
        if (!this.activeStream || this.currentView !== 'scan') return;

        const ctx = canvas.getContext('2d');
        
        if (FaceMatcher.matcher) {
            const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptors();

            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            resizedDetections.forEach(det => {
                const match = FaceMatcher.matcher.findBestMatch(det.descriptor);
                const box = det.detection.box;

                const isKnown = match.label !== 'unknown';
                const color = isKnown ? '#db2777' : '#ef4444'; 

                ctx.strokeStyle = color;
                ctx.lineWidth = 4;
                ctx.strokeRect(box.x, box.y, box.width, box.height);

                ctx.fillStyle = color;
                ctx.fillRect(box.x, box.y + box.height, box.width, 32);
                
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 16px Inter';
                const labelText = isKnown ? `LRN: ${match.label}` : 'Unknown';
                ctx.fillText(labelText, box.x + 8, box.y + box.height + 22);

                if (isKnown) {
                    const success = AppState.markAttendance(match.label);
                    if (success) {
                        const student = AppState.students.find(s => s.lrn === match.label);
                        this.showPresentPopup(student, popup, feedback);
                    }
                }
            });
        }

        this.animationId = requestAnimationFrame(() => this.runRecognitionLoop(video, canvas, feedback, popup));
    }

    showPresentPopup(student, popup, feedback) {
        if (!popup) return;
        const nameEl = popup.querySelector('.student-name');
        const lrnEl = popup.querySelector('.student-lrn');
        
        nameEl.textContent = student.name;
        lrnEl.textContent = student.lrn;
        
        popup.classList.add('active');
        if (feedback) feedback.innerHTML = `<div class="text-pink-300 font-bold text-xl uppercase tracking-widest">Access Granted</div>`;

        setTimeout(() => {
            popup.classList.remove('active');
            if (feedback) feedback.innerHTML = `<p class="text-lg font-medium opacity-80">Scanning...</p>`;
        }, 3000);
    }

    async openRegistration() {
        this.modal.innerHTML = Components.RegistrationModal();
        this.modal.classList.add('modal-active');
        lucide.createIcons();

        const video = document.getElementById('reg-video');
        const statusEl = document.getElementById('reg-status');
        const btnSave = document.getElementById('save-student');
        
        let capturedDescriptor = null;

        try {
            this.activeStream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = this.activeStream;
            video.classList.remove('grayscale', 'opacity-50');
            
            this.regInterval = setInterval(async () => {
                const descriptor = await FaceMatcher.getDescriptorFromVideo(video);
                if (descriptor) {
                    capturedDescriptor = descriptor;
                    statusEl.innerHTML = '<div class="absolute bottom-4 bg-pink-500 px-3 py-1 rounded-full text-[10px] font-bold text-white shadow-lg">FACE DETECTED</div>';
                } else {
                    statusEl.innerHTML = '<div class="absolute bottom-4 bg-pink-300 px-3 py-1 rounded-full text-[10px] font-bold text-white shadow-lg">POSITION FACE</div>';
                }
            }, 500);

        } catch (e) {
            statusEl.innerHTML = '<span class="text-red-400 text-xs font-bold">Camera Error</span>';
        }

        const close = () => {
            this.stopAllIntervals();
            this.stopCamera();
            this.modal.classList.remove('modal-active');
        };

        document.getElementById('close-modal').onclick = close;
        document.getElementById('cancel-reg').onclick = close;
        
        btnSave.onclick = async () => {
            const name = document.getElementById('reg-name').value.trim();
            const lrn = document.getElementById('reg-lrn').value.trim();
            const section = document.getElementById('reg-section').value;

            const lrnRegex = new RegExp('^[0-9]{11,12}$');
            
            if (!name) {
                alert("Please enter student's full name.");
                return;
            }
            if (!lrnRegex.test(lrn)) {
                alert("LRN must be exactly 11 or 12 digits.");
                return;
            }
            if (AppState.students.some(s => s.lrn === lrn)) {
                alert("A student with this LRN is already registered.");
                return;
            }
            if (!capturedDescriptor) {
                alert("No face detected. Please ensure your face is visible to the camera.");
                return;
            }

            btnSave.disabled = true;
            btnSave.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Processing...';
            lucide.createIcons();

            AppState.addStudent({ 
                name, 
                lrn, 
                section, 
                descriptor: Array.from(capturedDescriptor) 
            });

            this.showToast(`Registered ${name} successfully`);
            close();
        };
    }

    stopAllIntervals() {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        if (this.regInterval) clearInterval(this.regInterval);
        this.animationId = null;
        this.regInterval = null;
    }

    stopCamera() {
        if (this.activeStream) {
            this.activeStream.getTracks().forEach(track => track.stop());
            this.activeStream = null;
        }
    }

    showToast(msg, type = 'success') {
        const toast = document.getElementById('toast');
        const messageEl = document.getElementById('toast-message');
        const container = toast.firstElementChild;
        
        messageEl.textContent = msg;
        container.className = `px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-white ${type === 'error' ? 'bg-red-600' : 'bg-pink-600'}`;
        
        toast.style.opacity = '1';
        toast.style.transform = 'translateY(0)';
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
        }, 3000);
    }
}

const app = new App();
