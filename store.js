export const AppState = {
    students: JSON.parse(localStorage.getItem('edu_students')) || [],
    attendance: JSON.parse(localStorage.getItem('edu_attendance')) || [],
    
    sections: ['12 Tesla', '12 Hawking', '12 Venter'],

    addStudent(student) {

        this.students.push(student);
        this.save();
        window.dispatchEvent(new CustomEvent('stateChanged'));
    },

    deleteStudent(lrn) {
        this.students = this.students.filter(s => s.lrn !== lrn);


        this.save();
        window.dispatchEvent(new CustomEvent('stateChanged'));
    },

    markAttendance(lrn) {
        const student = this.students.find(s => s.lrn === lrn);
        if (!student) return false;

        const today = new Date().toLocaleDateString();
        const alreadyPresent = this.attendance.some(a => a.lrn === lrn && new Date(a.timestamp).toLocaleDateString() === today);

        if (!alreadyPresent) {
            this.attendance.push({
                lrn: student.lrn,
                name: student.name,
                section: student.section,
                timestamp: new Date().toISOString()
            });
            this.save();
            window.dispatchEvent(new CustomEvent('stateChanged'));
            return true;
        }
        return false;
    },

    save() {
        localStorage.setItem('edu_students', JSON.stringify(this.students));
        localStorage.setItem('edu_attendance', JSON.stringify(this.attendance));
    },

    getStats() {
        const today = new Date().toLocaleDateString();
        const todayAttendance = this.attendance.filter(a => new Date(a.timestamp).toLocaleDateString() === today);
        
        const sectionStats = this.sections.map(sec => {
            const totalInSec = this.students.filter(s => s.section === sec).length;
            const presentInSec = todayAttendance.filter(a => a.section === sec).length;
            return {
                name: sec,
                total: totalInSec,
                present: presentInSec,
                percent: totalInSec > 0 ? Math.round((presentInSec / totalInSec) * 100) : 0
            };
        });

        return {
            totalStudents: this.students.length,
            presentToday: todayAttendance.length,
            attendanceRate: this.students.length > 0 ? Math.round((todayAttendance.length / this.students.length) * 100) : 0,
            sections: sectionStats,
            recentActivity: [...todayAttendance].reverse().slice(0, 10)
        };
    }
};
